#!/usr/bin/env node
// Stop hook: run typecheck + Playwright e2e when app code changed since the last green run.
// Blocks (exit 2) with the output tail on stderr when either step fails.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const isWindows = process.platform === "win32";
const WATCHED = ["app", "components", "lib", "e2e"];
const TAIL_LINES = 80;

// pnpm may be missing from PATH (e.g. installed after Claude Code started).
// Add its standard install locations (Windows, macOS, Linux) for the child process.
function envWithPnpm() {
  const home = os.homedir();
  const extra = [
    process.env.PNPM_HOME,
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "pnpm"),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "pnpm", "bin"),
    path.join(home, "Library", "pnpm"),
    path.join(home, ".local", "share", "pnpm"),
  ].filter(Boolean);
  const key = Object.keys(process.env).find((k) => k.toUpperCase() === "PATH") ?? "PATH";
  return { ...process.env, [key]: [process.env[key], ...extra].filter(Boolean).join(path.delimiter) };
}

// "Command not found" from the shell: POSIX 127, cmd.exe 9009 or its message.
const pnpmMissing = (r) =>
  r.status === 127 ||
  r.status === 9009 ||
  /is not recognized as an internal or external command|pnpm: (command )?not found/i.test(
    `${r.stdout ?? ""}${r.stderr ?? ""}`,
  );

async function readStdin() {
  let data = "";
  for await (const chunk of process.stdin) data += chunk;
  return data;
}

let input = {};
try {
  input = JSON.parse((await readStdin()) || "{}");
} catch {
  input = {};
}

// Already continuing because of a Stop hook: don't loop.
if (input.stop_hook_active === true) process.exit(0);

// On Windows, accept MSYS/Git Bash style paths (/c/Users/...) as well as C:\Users\...
const toNative = (p) =>
  isWindows ? p.replace(/^\/([a-zA-Z])(?=\/)/, (_, drive) => `${drive.toUpperCase()}:`) : p;
const projectDir = path.resolve(toNative(process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd()));
const stampFile = path.join(projectDir, ".claude", "hooks", ".last-e2e-pass");

// On Windows pnpm is a .cmd shim, so run commands through the shell as one string
// (an args array with shell: true is deprecated, DEP0190). Args here are fixed and space-free.
function run(command, args, { capture = true } = {}) {
  return spawnSync(isWindows ? [command, ...args].join(" ") : command, isWindows ? [] : args, {
    cwd: projectDir,
    encoding: "utf8",
    shell: isWindows,
    env: envWithPnpm(),
    maxBuffer: 64 * 1024 * 1024,
    stdio: capture ? ["ignore", "pipe", "pipe"] : "inherit",
  });
}

// 1. Nothing to run without specs.
function hasSpecs(dir) {
  if (!existsSync(dir)) return false;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && hasSpecs(full)) return true;
    if (entry.isFile() && /\.(spec|test)\.[cm]?[jt]sx?$/.test(entry.name)) return true;
  }
  return false;
}
if (!hasSpecs(path.join(projectDir, "e2e"))) process.exit(0);

// 2. Fingerprint the watched folders: git status, staged + unstaged diffs, untracked files.
function fingerprint() {
  const inRepo = run("git", ["rev-parse", "--is-inside-work-tree"]);
  if (inRepo.status !== 0 || inRepo.stdout.trim() !== "true") return null; // no git: always run

  const hash = createHash("sha256");
  const git = (...args) => {
    const r = run("git", args);
    hash.update(`\0${args.join(" ")}\0${r.status}\0${r.stdout ?? ""}`);
    return r.stdout ?? "";
  };
  git("rev-parse", "HEAD");
  git("status", "--porcelain=v1", "--untracked-files=all", "--", ...WATCHED);
  git("diff", "--no-ext-diff", "--binary", "--", ...WATCHED);
  git("diff", "--cached", "--no-ext-diff", "--binary", "--", ...WATCHED);
  const untracked = git("ls-files", "--others", "--exclude-standard", "--", ...WATCHED)
    .split(/\r?\n/)
    .filter(Boolean)
    .sort();
  for (const file of untracked) {
    hash.update(`\0untracked:${file}\0`);
    try {
      hash.update(readFileSync(path.join(projectDir, file)));
    } catch {
      hash.update("<unreadable>");
    }
  }
  return hash.digest("hex");
}

const current = fingerprint();
if (current !== null && existsSync(stampFile)) {
  const previous = readFileSync(stampFile, "utf8").trim();
  if (previous === current) process.exit(0); // unchanged since the last green run
}

// 3. Typecheck, then e2e.
const tail = (text, lines) => text.trim().split(/\r?\n/).slice(-lines).join("\n");

function step(label, args) {
  const result = run("pnpm", args);
  if (result.error || pnpmMissing(result)) {
    // A missing tool is not a test failure: report it without blocking the stop.
    const why = result.error?.message ?? `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
    process.stderr.write(`run-e2e hook: could not run pnpm ${args.join(" ")}: ${why}\n`);
    process.exit(1);
  }
  if (result.status !== 0) {
    // Test/tsc results are on stdout; stderr is mostly dev-server log noise, so keep it short.
    const out = tail(result.stdout ?? "", TAIL_LINES);
    const err = tail(result.stderr ?? "", 15);
    process.stderr.write(
      `${label} failed (pnpm ${args.join(" ")}).\n` +
        `--- output (last ${TAIL_LINES} lines) ---\n${out || "(none)"}\n` +
        (err ? `--- stderr (last 15 lines) ---\n${err}\n` : ""),
    );
    process.exit(2);
  }
}

step("Typecheck", ["typecheck"]);
step("E2E tests", ["test:e2e", "--reporter=line"]);

// 4. Remember this state as green.
if (current !== null) writeFileSync(stampFile, `${current}\n`, "utf8");
process.exit(0);
