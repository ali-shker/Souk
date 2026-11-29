#!/usr/bin/env node
// PostToolUse hook (Edit|Write|MultiEdit): lint the edited file with ESLint.
// Blocks (exit 2) with the ESLint output on stderr when the file has errors or warnings.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const isWindows = process.platform === "win32";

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

// With shell: true (needed on Windows to run pnpm.cmd), quote args that contain spaces.
const quote = (arg) => (isWindows && /[\s"&|<>^]/.test(arg) ? `"${arg.replace(/"/g, '\\"')}"` : arg);

let input = {};
try {
  input = JSON.parse((await readStdin()) || "{}");
} catch {
  process.exit(0); // Not our payload; never block on bad input.
}

const filePath = input?.tool_input?.file_path;
if (typeof filePath !== "string" || filePath === "") process.exit(0);

// On Windows, accept MSYS/Git Bash style paths (/c/Users/...) as well as C:\Users\...
const toNative = (p) =>
  isWindows ? p.replace(/^\/([a-zA-Z])(?=\/)/, (_, drive) => `${drive.toUpperCase()}:`) : p;

const projectDir = path.resolve(toNative(process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd()));
const absolute = path.resolve(projectDir, toNative(filePath));
const relative = path.relative(projectDir, absolute);

// Only files inside the project…
if (relative === "" || relative.startsWith("..") || path.isAbsolute(relative)) process.exit(0);
// …with a JS/TS extension…
if (!/\.(ts|tsx|js|jsx)$/i.test(relative)) process.exit(0);
// …outside dependency and build folders.
const segments = relative.split(/[\\/]+/);
if (segments.includes("node_modules") || segments.includes(".next")) process.exit(0);
if (!existsSync(absolute)) process.exit(0);

const args = ["exec", "eslint", "--max-warnings=0", "--no-warn-ignored", relative.split(path.sep).join("/")];
// On Windows pnpm is a .cmd shim, so run it through the shell as one pre-quoted
// command string (an args array with shell: true is deprecated, DEP0190).
const result = spawnSync(isWindows ? `pnpm ${args.map(quote).join(" ")}` : "pnpm", isWindows ? [] : args, {
  cwd: projectDir,
  encoding: "utf8",
  shell: isWindows,
  env: envWithPnpm(),
  maxBuffer: 16 * 1024 * 1024,
});

if (result.error || pnpmMissing(result)) {
  // pnpm/eslint could not start: report it (non-blocking) instead of blocking the edit.
  const why = result.error?.message ?? `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
  process.stderr.write(`lint-file hook: could not run pnpm exec eslint: ${why}\n`);
  process.exit(1);
}

if (result.status !== 0) {
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
  process.stderr.write(`ESLint found problems in ${relative}:\n${output}\n`);
  process.exit(2);
}

process.exit(0);
