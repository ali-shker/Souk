"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

import { cartStore, lineKey, type CartLine } from "@/components/cart/cart-store";
import { pluralize } from "@/lib/format";
import type { Product, Seller } from "@/lib/mock-data";
import { getProductById, getSellerById, getStock } from "@/lib/products";

export type DetailedLine = CartLine & {
  key: string;
  product: Product;
  stock: number;
  lineTotal: number;
};

export type SellerGroup = {
  seller: Seller;
  lines: DetailedLine[];
  subtotal: number;
  shipping: number;
};

type AddItemInput = Omit<CartLine, "quantity"> & { quantity: number };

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

function detail(lines: CartLine[]): DetailedLine[] {
  return lines.flatMap((line) => {
    const product = getProductById(line.productId);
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
    const seller = getSellerById(line.product.sellerId);
    if (!seller) continue;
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

export function CartProvider({ children }: { children: React.ReactNode }) {
  const rawLines = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getSnapshot,
    cartStore.getServerSnapshot,
  );
  const [isOpen, setOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const addItem = useCallback((input: AddItemInput) => {
    const product = getProductById(input.productId);
    if (!product) return;
    const stock = getStock(product, input.size);
    const current = cartStore.getSnapshot();
    const key = lineKey(input);
    const existing = current.find((l) => lineKey(l) === key);
    const quantity = Math.min(stock, (existing?.quantity ?? 0) + input.quantity);
    if (quantity <= 0) return;

    const next = existing
      ? current.map((l) => (lineKey(l) === key ? { ...l, quantity } : l))
      : [...current, { ...input, quantity }];
    cartStore.set(next);
    setAnnouncement(
      `Added ${product.name} to your cart. Cart has ${pluralize(countOf(next), "item")}.`,
    );
    setOpen(true);
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    const current = cartStore.getSnapshot();
    const line = current.find((l) => lineKey(l) === key);
    const product = line && getProductById(line.productId);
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
    const name = line ? getProductById(line.productId)?.name : undefined;
    setAnnouncement(
      `${name ? `Removed ${name}. ` : ""}Cart has ${pluralize(countOf(next), "item")}.`,
    );
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const lines = detail(rawLines);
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
  }, [rawLines, isOpen, announcement, addItem, setQuantity, removeLine]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
