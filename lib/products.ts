// Server-only catalog queries (Postgres via Drizzle). Never import this from a
// "use client" file: it pulls in the database driver. Client code uses
// lib/stock.ts, lib/catalog-types.ts and /api/cart-products instead.

import { and, asc, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { cache } from "react";

import { db } from "@/db";
import { categories, products, sellers } from "@/db/schema";
import { toCartProduct } from "@/lib/cart-product";
import type {
  CartProduct,
  Category,
  Product,
  Review,
  Seller,
} from "@/lib/catalog-types";
import { reviews } from "@/lib/mock-data";

/* ------------------------------------------------------------------ */
/* Mapping                                                             */
/* ------------------------------------------------------------------ */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Postgres rejects malformed uuids with an error; treat them as "not found". */
export const isUuid = (value: string) => UUID.test(value);

type SellerRow = typeof sellers.$inferSelect;

function toSeller(row: SellerRow): Seller {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    city: row.city,
    avatar: row.avatar,
    banner: row.banner,
    joinedYear: row.createdAt.getUTCFullYear(),
    rating: row.rating,
    salesCount: row.salesCount,
    verified: row.verified,
    bio: row.bio,
    returnPolicy: row.returnPolicy,
    shippingPrice: row.shippingPrice,
  };
}

function toCategory(row: typeof categories.$inferSelect): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    image: row.image,
  };
}

/** Relations loaded with every product: one SQL statement per query, no N+1. */
const productWith = {
  seller: { columns: { id: true, slug: true, name: true, shippingPrice: true, verified: true } },
  category: { columns: { slug: true } },
  variants: {
    columns: { size: true, stock: true },
    orderBy: (v, { asc }) => [asc(v.position)],
  },
  images: {
    columns: { url: true },
    orderBy: (i, { asc }) => [asc(i.position)],
  },
} as const satisfies NonNullable<Parameters<typeof db.query.products.findMany>[0]>["with"];

type ProductRow = NonNullable<
  Awaited<ReturnType<typeof db.query.products.findFirst<{ with: typeof productWith }>>>
>;

function toProduct(row: ProductRow): Product {
  const onSale = row.salePrice !== null && row.salePrice < row.price;
  const sized = row.variants.some((v) => v.size !== null);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    sellerId: row.sellerId,
    sellerSlug: row.seller.slug,
    sellerName: row.seller.name,
    category: row.category.slug,
    price: onSale ? row.salePrice! : row.price,
    compareAtPrice: onSale ? row.price : undefined,
    rating: row.rating,
    reviewCount: row.reviewCount,
    freeShipping: row.freeShipping,
    createdAt: row.createdAt.toISOString(),
    images: row.images.map((i) => i.url),
    colours: row.colours,
    sizes: sized
      ? row.variants.flatMap((v) => (v.size === null ? [] : [{ label: v.size, stock: v.stock }]))
      : undefined,
    stock: sized ? undefined : (row.variants[0]?.stock ?? 0),
    description: row.description,
    details: row.details,
    shipsFrom: row.shipsFrom,
    processingTime: row.processingTime,
  };
}

const findProducts = async (
  options: Omit<NonNullable<Parameters<typeof db.query.products.findMany>[0]>, "with"> = {},
) => {
  const rows = await db.query.products.findMany({
    orderBy: [desc(products.createdAt), asc(products.slug)],
    ...options,
    with: productWith,
  });
  return rows.map(toProduct);
};

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export const getCategories = cache(async (): Promise<Category[]> => {
  const rows = await db.select().from(categories).orderBy(asc(categories.position), asc(categories.name));
  return rows.map(toCategory);
});

export const getCategory = cache(async (slug: string): Promise<Category | undefined> => {
  return (await getCategories()).find((c) => c.slug === slug);
});

export async function isCategorySlug(slug: string): Promise<boolean> {
  return (await getCategory(slug)) !== undefined;
}

/* ------------------------------------------------------------------ */
/* Sellers                                                             */
/* ------------------------------------------------------------------ */

export const getSellers = cache(async (): Promise<Seller[]> => {
  const rows = await db.select().from(sellers).orderBy(asc(sellers.createdAt), asc(sellers.name));
  return rows.map(toSeller);
});

export const getSellerById = cache(async (id: string): Promise<Seller | undefined> => {
  if (!isUuid(id)) return undefined;
  const [row] = await db.select().from(sellers).where(eq(sellers.id, id)).limit(1);
  return row ? toSeller(row) : undefined;
});

export const getSellerBySlug = cache(async (slug: string): Promise<Seller | undefined> => {
  const [row] = await db.select().from(sellers).where(eq(sellers.slug, slug)).limit(1);
  return row ? toSeller(row) : undefined;
});

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

/** Every product, newest first. */
export const getProducts = cache(async (): Promise<Product[]> => findProducts());

export const getProductById = cache(async (id: string): Promise<Product | undefined> => {
  if (!isUuid(id)) return undefined;
  const [product] = await findProducts({ where: eq(products.id, id), limit: 1 });
  return product;
});

export const getProductBySlug = cache(async (slug: string): Promise<Product | undefined> => {
  const [product] = await findProducts({ where: eq(products.slug, slug), limit: 1 });
  return product;
});

/** Products in one category, newest first. */
export const getProductsByCategory = cache(async (slug: string): Promise<Product[]> => {
  const category = await getCategory(slug);
  if (!category) return [];
  return findProducts({ where: eq(products.categoryId, category.id) });
});

export async function getNewArrivals(limit = 8): Promise<Product[]> {
  return findProducts({ limit });
}

/** Same category, products from other sellers first, then the same seller. */
export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const [row] = await db
    .select({ categoryId: products.categoryId })
    .from(products)
    .where(eq(products.id, product.id))
    .limit(1);
  if (!row) return [];
  return findProducts({
    where: and(eq(products.categoryId, row.categoryId), ne(products.id, product.id)),
    orderBy: [
      sql`(${products.sellerId} = ${product.sellerId})`,
      desc(products.createdAt),
      asc(products.slug),
    ],
    limit,
  });
}

export async function getMoreFromSeller(product: Product, limit = 4): Promise<Product[]> {
  return findProducts({
    where: and(eq(products.sellerId, product.sellerId), ne(products.id, product.id)),
    limit,
  });
}

/** Minimal product data for the client-side cart. Unknown or malformed ids are skipped. */
export async function getCartProducts(ids: string[]): Promise<CartProduct[]> {
  const valid = [...new Set(ids)].filter(isUuid);
  if (valid.length === 0) return [];
  const rows = await db.query.products.findMany({
    where: inArray(products.id, valid),
    with: productWith,
  });
  return rows.map((row) => toCartProduct(toProduct(row), row.seller));
}

/* ------------------------------------------------------------------ */
/* Reviews (still mock; keyed by product slug)                         */
/* ------------------------------------------------------------------ */

export function getReviews(productSlug: string): Review[] {
  return reviews
    .filter((r) => r.productSlug === productSlug)
    .sort((a, b) => b.date.localeCompare(a.date));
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
export function getRatingSummary(product: Pick<Product, "rating" | "reviewCount">): RatingSummary {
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

export const getProductsBySeller = cache(async (sellerId: string): Promise<Product[]> => {
  if (!isUuid(sellerId)) return [];
  return findProducts({ where: eq(products.sellerId, sellerId) });
});

export type SellerCategory = { slug: string; name: string; count: number };

/** Categories a seller lists in, with item counts, in catalog order. */
export async function getSellerCategories(sellerId: string): Promise<SellerCategory[]> {
  const [items, all] = await Promise.all([getProductsBySeller(sellerId), getCategories()]);
  return all
    .map((c) => ({ slug: c.slug, name: c.name, count: items.filter((p) => p.category === c.slug).length }))
    .filter((c) => c.count > 0);
}

export type SellerReview = Review & { product: Product };

/** Most recent reviews across all of a seller's products. */
export async function getSellerReviews(sellerId: string, limit = 6): Promise<SellerReview[]> {
  const bySlug = new Map((await getProductsBySeller(sellerId)).map((p) => [p.slug, p]));
  return reviews
    .filter((r) => bySlug.has(r.productSlug))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit)
    .flatMap((r) => {
      const product = bySlug.get(r.productSlug);
      return product ? [{ ...r, product }] : [];
    });
}
