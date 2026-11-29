import {
  categories,
  products,
  reviews,
  sellers,
  type Category,
  type CategorySlug,
  type Product,
  type Review,
  type Seller,
} from "@/lib/mock-data";

export function getCategories(): Category[] {
  return categories;
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function isCategorySlug(slug: string): slug is CategorySlug {
  return categories.some((c) => c.slug === slug);
}

export function getSellers(): Seller[] {
  return sellers;
}

export function getSellerById(id: string): Seller | undefined {
  return sellers.find((s) => s.id === id);
}

export function getSellerBySlug(slug: string): Seller | undefined {
  return sellers.find((s) => s.slug === slug);
}

export function getProducts(): Product[] {
  return products;
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getNewArrivals(limit = 8): Product[] {
  return [...products]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

/** Same category, products from other sellers first, then the same seller. */
export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = products.filter(
    (p) => p.category === product.category && p.id !== product.id,
  );
  const otherSellers = sameCategory.filter((p) => p.sellerId !== product.sellerId);
  const sameSeller = sameCategory.filter((p) => p.sellerId === product.sellerId);
  return [...otherSellers, ...sameSeller].slice(0, limit);
}

export function getMoreFromSeller(product: Product, limit = 4): Product[] {
  return products
    .filter((p) => p.sellerId === product.sellerId && p.id !== product.id)
    .slice(0, limit);
}

export function getReviews(productId: string): Review[] {
  return reviews
    .filter((r) => r.productId === productId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Units available for a product, or for one of its sizes. */
export function getStock(product: Product, size?: string | null): number {
  if (product.sizes) {
    if (!size) return 0;
    return product.sizes.find((s) => s.label === size)?.stock ?? 0;
  }
  return product.stock ?? 0;
}

export type RatingSummary = {
  average: number;
  total: number;
  /** Counts for 5, 4, 3, 2 and 1 stars, in that order. */
  breakdown: { stars: number; count: number }[];
};

/**
 * Builds a believable star distribution that sums to reviewCount and averages
 * (approximately) to the product's rating. Deterministic, so it renders the same everywhere.
 */
export function getRatingSummary(product: Product): RatingSummary {
  const total = product.reviewCount;
  const counts: Record<number, number> = { 5: total, 4: 0, 3: 0, 2: 0, 1: 0 };
  let deficit = Math.round((5 - product.rating) * total);
  const steps = [4, 4, 3, 4, 2, 4, 3, 1];
  let i = 0;
  while (deficit > 0 && counts[5] > 0) {
    const target = steps[i % steps.length];
    const cost = 5 - target;
    const star = cost <= deficit ? target : 4;
    counts[5] -= 1;
    counts[star] += 1;
    deficit -= 5 - star;
    i += 1;
  }
  return {
    average: product.rating,
    total,
    breakdown: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: counts[stars] })),
  };
}

/* ------------------------------------------------------------------ */
/* Seller shop                                                         */
/* ------------------------------------------------------------------ */

export function getProductsBySeller(sellerId: string): Product[] {
  return products.filter((p) => p.sellerId === sellerId);
}

export type SellerCategory = { slug: CategorySlug; name: string; count: number };

/** Categories a seller lists in, with item counts, in catalog order. */
export function getSellerCategories(sellerId: string): SellerCategory[] {
  const items = getProductsBySeller(sellerId);
  return categories
    .map((c) => ({ slug: c.slug, name: c.name, count: items.filter((p) => p.category === c.slug).length }))
    .filter((c) => c.count > 0);
}

export type SellerReview = Review & { product: Product };

/** Most recent reviews across all of a seller's products. */
export function getSellerReviews(sellerId: string, limit = 6): SellerReview[] {
  const byId = new Map(getProductsBySeller(sellerId).map((p) => [p.id, p]));
  return reviews
    .filter((r) => byId.has(r.productId))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit)
    .flatMap((r) => {
      const product = byId.get(r.productId);
      return product ? [{ ...r, product }] : [];
    });
}
