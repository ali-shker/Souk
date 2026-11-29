import { z } from "zod";

import type { Product } from "@/lib/mock-data";

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]["value"];

export type CatalogFilters = {
  q?: string;
  /** Seller ids. */
  sellers: string[];
  /** Whole dollars. */
  min?: number;
  /** Whole dollars. */
  max?: number;
  rating?: 3 | 4;
  freeShipping: boolean;
  sort: SortKey;
};

export type RawSearchParams = Record<string, string | string[] | undefined>;

const first = (v: unknown) => (Array.isArray(v) ? v[0] : v);

const dollars = z.preprocess(
  (v) => {
    const raw = first(v);
    return raw === undefined || raw === "" ? undefined : Number(raw);
  },
  z.number().int().nonnegative().max(100000).optional().catch(undefined),
);

const schema = z.object({
  q: z.preprocess(first, z.string().trim().max(80).optional().catch(undefined)),
  seller: z.preprocess(
    (v) => (Array.isArray(v) ? v.join(",") : v),
    z.string().max(200).optional().catch(undefined),
  ),
  min: dollars,
  max: dollars,
  rating: z.preprocess(
    (v) => Number(first(v)),
    z.union([z.literal(3), z.literal(4)]).optional().catch(undefined),
  ),
  free: z.preprocess(first, z.string().optional().catch(undefined)),
  sort: z.preprocess(
    first,
    z.enum(["newest", "price-asc", "price-desc", "rating"]).catch("newest"),
  ),
});

/** Parses untrusted URL search params into filters; bad values fall back to defaults. */
export function parseCatalogParams(params: RawSearchParams): CatalogFilters {
  const parsed = schema.parse(params);
  return {
    q: parsed.q || undefined,
    sellers: parsed.seller ? parsed.seller.split(",").filter(Boolean) : [],
    min: parsed.min,
    max: parsed.max,
    rating: parsed.rating,
    freeShipping: parsed.free === "1",
    sort: parsed.sort,
  };
}

const SORTERS: Record<SortKey, (a: Product, b: Product) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
};

export function filterAndSortProducts(list: Product[], filters: CatalogFilters): Product[] {
  const q = filters.q?.toLowerCase();
  return list
    .filter((p) => {
      if (q && !p.name.toLowerCase().includes(q)) return false;
      if (filters.sellers.length > 0 && !filters.sellers.includes(p.sellerId)) return false;
      if (filters.min !== undefined && p.price < filters.min * 100) return false;
      if (filters.max !== undefined && p.price > filters.max * 100) return false;
      if (filters.rating !== undefined && p.rating < filters.rating) return false;
      if (filters.freeShipping && !p.freeShipping) return false;
      return true;
    })
    .sort(SORTERS[filters.sort]);
}

/** Serialises filters back to a query string (defaults omitted). */
export function toSearchParams(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.sellers.length > 0) params.set("seller", filters.sellers.join(","));
  if (filters.min !== undefined) params.set("min", String(filters.min));
  if (filters.max !== undefined) params.set("max", String(filters.max));
  if (filters.rating !== undefined) params.set("rating", String(filters.rating));
  if (filters.freeShipping) params.set("free", "1");
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  return params;
}

export function catalogHref(basePath: string, filters: CatalogFilters): string {
  const qs = toSearchParams(filters).toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/** Number of active filters (sort is not a filter). */
export function countActiveFilters(filters: CatalogFilters): number {
  return (
    filters.sellers.length +
    (filters.min !== undefined || filters.max !== undefined ? 1 : 0) +
    (filters.rating !== undefined ? 1 : 0) +
    (filters.freeShipping ? 1 : 0) +
    (filters.q ? 1 : 0)
  );
}

/** Filters with everything cleared but the sort kept. */
export function clearedFilters(filters: CatalogFilters): CatalogFilters {
  return { sellers: [], freeShipping: false, sort: filters.sort };
}

/* ------------------------------------------------------------------ */
/* Seller shop page params: ?category=…&sort=…                          */
/* ------------------------------------------------------------------ */

const CATEGORY_SLUGS = ["fashion", "jewelry", "home-living", "beauty", "art", "accessories"] as const;

const shopSchema = z.object({
  category: z.preprocess(first, z.enum(CATEGORY_SLUGS).optional().catch(undefined)),
  sort: z.preprocess(first, z.enum(["newest", "price-asc", "price-desc", "rating"]).catch("newest")),
});

export type SellerShopParams = {
  category?: (typeof CATEGORY_SLUGS)[number];
  sort: SortKey;
};

/** Unknown categories are ignored (show everything); bad sorts fall back to newest. */
export function parseSellerShopParams(params: RawSearchParams): SellerShopParams {
  return shopSchema.parse(params);
}

export function sellerShopHref(basePath: string, params: SellerShopParams): string {
  const qs = new URLSearchParams();
  if (params.category) qs.set("category", params.category);
  if (params.sort !== "newest") qs.set("sort", params.sort);
  const s = qs.toString();
  return s ? `${basePath}?${s}` : basePath;
}
