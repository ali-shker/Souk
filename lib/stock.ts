import type { Product } from "@/lib/catalog-types";

type Stocked = Pick<Product, "sizes" | "stock">;

/** Units available for a product, or for one of its sizes. Pure; safe on the client. */
export function getStock(product: Stocked, size?: string | null): number {
  if (product.sizes) {
    if (!size) return 0;
    return product.sizes.find((s) => s.label === size)?.stock ?? 0;
  }
  return product.stock ?? 0;
}

export function isSoldOut(product: Stocked): boolean {
  return product.sizes ? product.sizes.every((s) => s.stock === 0) : (product.stock ?? 0) === 0;
}
