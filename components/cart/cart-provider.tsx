"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { cartStore, lineKey, reconcileLines, type CartLine } from "@/components/cart/cart-store";
import type { CartProduct } from "@/lib/catalog-types";
import { pluralize } from "@/lib/format";
import { getStock } from "@/lib/stock";

export type DetailedLine = CartLine & {
  key: string;
  product: CartProduct;
  stock: number;
  lineTotal: number;
};

export type SellerGroup = {
  seller: CartProduct["seller"];
  lines: DetailedLine[];
  subtotal: number;
  shipping: number;
};

/** The caller passes the product it is showing, so adding never waits on the network. */
type AddItemInput = Omit<CartLine, "quantity" | "productId"> & {
  product: CartProduct;
  quantity: number;
};

type CartContextValue = {
  lines: DetailedLine[];
  groups: SellerGroup[];
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  /** Screen-reader announcement for the last cart change. */
  announcement: string;
  addItem: (input: AddItemInput) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeLine: (key: string) => void;
  /** Units of a product/size already in the cart. */
  quantityInCart: (productId: string, colour: string, size: string | null) => number;
};

const CartContext = createContext<CartContextValue | null>(null);

type Catalog = ReadonlyMap<string, CartProduct>;
const EMPTY_CATALOG: Catalog = new Map();
const EMPTY_SET: ReadonlySet<string> = new Set();

/** Lines whose product has loaded; others stay hidden until it arrives. */
function detail(lines: CartLine[], catalog: Catalog): DetailedLine[] {
  return lines.flatMap((line) => {
    const product = catalog.get(line.productId);
    if (!product) return [];
    return [
      {
        ...line,
        key: lineKey(line),
        product,
        stock: getStock(product, line.size),
        lineTotal: product.price * line.quantity,
      },
    ];
  });
}

function groupBySeller(lines: DetailedLine[]): SellerGroup[] {
  const groups = new Map<string, SellerGroup>();
  for (const line of lines) {
    const seller = line.product.seller;
    const group = groups.get(seller.id) ?? { seller, lines: [], subtotal: 0, shipping: 0 };
    group.lines.push(line);
    group.subtotal += line.lineTotal;
    groups.set(seller.id, group);
  }
  // One shipping charge per seller, waived when every item in the group ships free.
  for (const group of groups.values()) {
    group.shipping = group.lines.every((l) => l.product.freeShipping)
      ? 0
      : group.seller.shippingPrice;
  }
  return [...groups.values()];
}

const countOf = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0);

const sameLines = (a: CartLine[], b: CartLine[]) =>
  a.length === b.length &&
  a.every((l, i) => lineKey(l) === lineKey(b[i]) && l.quantity === b[i].quantity);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const rawLines = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getSnapshot,
    cartStore.getServerSnapshot,
  );
  const [isOpen, setOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [catalog, setCatalog] = useState<Catalog>(EMPTY_CATALOG);
  /** Ids the server says don't exist (deleted products, old mock ids). */
  const [missing, setMissing] = useState<ReadonlySet<string>>(EMPTY_SET);
  // Latest catalog for the stable event callbacks below (synced after each commit).
  const catalogRef = useRef(catalog);
  useEffect(() => {
    catalogRef.current = catalog;
  }, [catalog]);
  const inFlight = useRef(new Set<string>());

  const remember = useCallback((products: CartProduct[]) => {
    if (products.length === 0) return;
    setCatalog((prev) => {
      const next = new Map(prev);
      for (const p of products) next.set(p.id, p);
      return next;
    });
  }, []);

  // Load product data for saved lines we don't know yet.
  useEffect(() => {
    const ids = [
      ...new Set(
        rawLines
          .map((l) => l.productId)
          .filter((id) => !catalog.has(id) && !missing.has(id) && !inFlight.current.has(id)),
      ),
    ];
    if (ids.length === 0) return;
    for (const id of ids) inFlight.current.add(id);

    fetch(`/api/cart-products?ids=${encodeURIComponent(ids.join(","))}`)
      .then((res) => (res.ok ? (res.json() as Promise<CartProduct[]>) : Promise.reject(res)))
      .then((products) => {
        remember(products);
        const found = new Set(products.map((p) => p.id));
        const gone = ids.filter((id) => !found.has(id));
        if (gone.length > 0) setMissing((prev) => new Set([...prev, ...gone]));
      })
      .catch(() => {
        // Network or server error: keep the lines as they are; a later change retries.
      })
      .finally(() => {
        for (const id of ids) inFlight.current.delete(id);
      });
  }, [rawLines, catalog, missing, remember]);

  // Once data is in, drop invalid or sold-out lines and clamp quantities to stock.
  useEffect(() => {
    const next = reconcileLines(rawLines, catalog, missing);
    if (!sameLines(next, rawLines)) cartStore.set(next);
  }, [rawLines, catalog, missing]);

  const addItem = useCallback(
    ({ product, quantity: requested, ...input }: AddItemInput) => {
      remember([product]);
      const line = { ...input, productId: product.id };
      const stock = getStock(product, line.size);
      const current = cartStore.getSnapshot();
      const key = lineKey(line);
      const existing = current.find((l) => lineKey(l) === key);
      const quantity = Math.min(stock, (existing?.quantity ?? 0) + requested);
      if (quantity <= 0) return;

      const next = existing
        ? current.map((l) => (lineKey(l) === key ? { ...l, quantity } : l))
        : [...current, { ...line, quantity }];
      cartStore.set(next);
      setAnnouncement(
        `Added ${product.name} to your cart. Cart has ${pluralize(countOf(next), "item")}.`,
      );
      setOpen(true);
    },
    [remember],
  );

  const setQuantity = useCallback((key: string, quantity: number) => {
    const current = cartStore.getSnapshot();
    const line = current.find((l) => lineKey(l) === key);
    const product = line && catalogRef.current.get(line.productId);
    if (!line || !product) return;
    const clamped = Math.max(1, Math.min(getStock(product, line.size), quantity));
    if (clamped === line.quantity) return;
    const next = current.map((l) => (lineKey(l) === key ? { ...l, quantity: clamped } : l));
    cartStore.set(next);
    setAnnouncement(
      `${product.name} quantity ${clamped}. Cart has ${pluralize(countOf(next), "item")}.`,
    );
  }, []);

  const removeLine = useCallback((key: string) => {
    const current = cartStore.getSnapshot();
    const line = current.find((l) => lineKey(l) === key);
    const next = current.filter((l) => lineKey(l) !== key);
    cartStore.set(next);
    const name = line ? catalogRef.current.get(line.productId)?.name : undefined;
    setAnnouncement(
      `${name ? `Removed ${name}. ` : ""}Cart has ${pluralize(countOf(next), "item")}.`,
    );
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const lines = detail(rawLines, catalog);
    const groups = groupBySeller(lines);
    const subtotal = groups.reduce((n, g) => n + g.subtotal, 0);
    const shipping = groups.reduce((n, g) => n + g.shipping, 0);
    return {
      lines,
      groups,
      count: countOf(rawLines),
      subtotal,
      shipping,
      total: subtotal + shipping,
      isOpen,
      setOpen,
      announcement,
      addItem,
      setQuantity,
      removeLine,
      quantityInCart: (productId, colour, size) =>
        rawLines.find((l) => lineKey(l) === lineKey({ productId, colour, size }))?.quantity ?? 0,
    };
  }, [rawLines, catalog, isOpen, announcement, addItem, setQuantity, removeLine]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
