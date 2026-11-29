import { z } from "zod";

import type { CartProduct } from "@/lib/catalog-types";
import { getStock } from "@/lib/stock";

export type CartLine = {
  productId: string;
  colour: string;
  /** null for products without sizes. */
  size: string | null;
  quantity: number;
};

export const STORAGE_KEY = "souk:cart:v1";

export function lineKey(line: Pick<CartLine, "productId" | "colour" | "size">) {
  return `${line.productId}::${line.colour}::${line.size ?? ""}`;
}

const lineSchema = z.object({
  productId: z.string().min(1),
  colour: z.string().min(1),
  size: z.string().min(1).nullable(),
  quantity: z.number().int().positive(),
});

const storedSchema = z.object({
  version: z.literal(1),
  lines: z.array(z.unknown()),
});

/**
 * Turns whatever is in storage into structurally valid cart lines: invalid
 * JSON, an old shape and malformed lines are dropped, duplicates are merged.
 * Product checks need catalog data, so they happen in reconcileLines.
 */
export function sanitizeLines(raw: unknown): CartLine[] {
  const stored = storedSchema.safeParse(raw);
  if (!stored.success) return [];

  const merged = new Map<string, CartLine>();
  for (const candidate of stored.data.lines) {
    const parsed = lineSchema.safeParse(candidate);
    if (!parsed.success) continue;
    const line = parsed.data;
    const key = lineKey(line);
    merged.set(key, { ...line, quantity: (merged.get(key)?.quantity ?? 0) + line.quantity });
  }
  return [...merged.values()];
}

/**
 * Checks lines against loaded catalog data: unknown products, colours and
 * sizes and sold-out items are dropped, and quantities are clamped to stock.
 * Lines whose product hasn't loaded yet (`products` lacks the id and
 * `missing` doesn't list it) are kept untouched.
 */
export function reconcileLines(
  lines: CartLine[],
  products: ReadonlyMap<string, CartProduct>,
  missing: ReadonlySet<string>,
): CartLine[] {
  return lines.flatMap((line) => {
    if (missing.has(line.productId)) return [];
    const product = products.get(line.productId);
    if (!product) return [line];
    if (!product.colours.some((c) => c.name === line.colour)) return [];
    if (product.sizes ? !product.sizes.some((s) => s.label === line.size) : line.size !== null) {
      return [];
    }
    const stock = getStock(product, line.size);
    if (stock <= 0) return [];
    return [{ ...line, quantity: Math.min(stock, line.quantity) }];
  });
}

function readStorage(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeLines(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

function writeStorage(lines: CartLine[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, lines }));
  } catch {
    // Storage can be full or blocked (private mode); the in-memory cart still works.
  }
}

/* A tiny external store so React reads the cart via useSyncExternalStore:
   the server snapshot is always empty, and the saved cart is read on the client
   only, which keeps hydration consistent. */

const EMPTY: CartLine[] = [];
let lines: CartLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  lines = readStorage();
}

function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;
  lines = readStorage();
  emit();
}

export const cartStore = {
  subscribe(listener: () => void) {
    ensureLoaded();
    if (listeners.size === 0) window.addEventListener("storage", onStorage);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) window.removeEventListener("storage", onStorage);
    };
  },
  getSnapshot(): CartLine[] {
    ensureLoaded();
    return lines;
  },
  getServerSnapshot(): CartLine[] {
    return EMPTY;
  },
  set(next: CartLine[]) {
    lines = next;
    writeStorage(next);
    emit();
  },
};
