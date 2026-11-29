/**
 * Loads the mock catalog (lib/mock-data.ts) into Postgres. Idempotent: rows are
 * upserted on natural keys (slugs, product+size, product+position), so running
 * it again updates in place. Only variants/images of seeded products that are
 * no longer in the mock are pruned; other sellers/products are never deleted.
 *
 *   pnpm db:seed      (reads DATABASE_URL from .env.local)
 *
 * Runs with plain Node (type stripping): relative imports with .ts extensions only.
 */

import { and, count, getTableColumns, inArray, notInArray, sql, type SQL } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import type { PgTable } from "drizzle-orm/pg-core";

import { categories as seedCategories, products as seedProducts, sellers as seedSellers } from "../lib/mock-data.ts";
import * as schema from "./schema.ts";

const { categories, productImages, products, productVariants, sellers } = schema;

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local and try again.");
  process.exit(1);
}

const db = drizzle({ connection: url, schema });

/** `set` clause that overwrites the given columns with the incoming row's values. */
function excluded<T extends PgTable>(table: T, keys: (keyof T["_"]["columns"] & string)[]) {
  const columns = getTableColumns(table) as Record<string, { name: string }>;
  return Object.fromEntries(
    keys.map((key) => [key, sql.raw(`excluded."${columns[key].name}"`)]),
  ) as Record<string, SQL>;
}

const skuPart = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "");

async function main() {
  // Categories
  const categoryRows = await db
    .insert(categories)
    .values(
      seedCategories.map((c, position) => ({
        slug: c.slug,
        name: c.name,
        description: c.description,
        image: c.image,
        position,
      })),
    )
    .onConflictDoUpdate({
      target: categories.slug,
      set: excluded(categories, ["name", "description", "image", "position"]),
    })
    .returning({ id: categories.id, slug: categories.slug });
  const categoryId = new Map(categoryRows.map((r) => [r.slug, r.id]));

  // Sellers
  const sellerRows = await db
    .insert(sellers)
    .values(
      seedSellers.map((s) => ({
        slug: s.slug,
        name: s.name,
        city: s.city,
        bio: s.bio,
        avatar: s.avatar,
        banner: s.banner,
        rating: s.rating,
        salesCount: s.salesCount,
        verified: s.verified,
        returnPolicy: s.returnPolicy,
        shippingPrice: s.shippingPrice,
        createdAt: new Date(`${s.joinedYear}-01-01T00:00:00Z`),
      })),
    )
    .onConflictDoUpdate({
      target: sellers.slug,
      set: excluded(sellers, [
        "name", "city", "bio", "avatar", "banner", "rating", "salesCount",
        "verified", "returnPolicy", "shippingPrice", "createdAt",
      ]),
    })
    .returning({ id: sellers.id, slug: sellers.slug });
  const sellerIdBySlug = new Map(sellerRows.map((r) => [r.slug, r.id]));
  const sellerId = new Map(seedSellers.map((s) => [s.id, sellerIdBySlug.get(s.slug)!]));

  // Products. Mock `price` is the current price and `compareAtPrice` the original;
  // the table stores the regular price plus an optional sale price.
  const productRows = await db
    .insert(products)
    .values(
      seedProducts.map((p) => {
        const seller = sellerId.get(p.sellerId);
        const category = categoryId.get(p.category);
        if (!seller || !category) throw new Error(`Unknown seller/category for ${p.slug}`);
        const onSale = p.compareAtPrice !== undefined && p.compareAtPrice > p.price;
        return {
          slug: p.slug,
          name: p.name,
          sellerId: seller,
          categoryId: category,
          description: p.description,
          details: p.details,
          price: onSale ? p.compareAtPrice! : p.price,
          salePrice: onSale ? p.price : null,
          currency: "USD",
          colours: p.colours,
          shipsFrom: p.shipsFrom,
          processingTime: p.processingTime,
          freeShipping: p.freeShipping,
          rating: p.rating,
          reviewCount: p.reviewCount,
          featured: false,
          createdAt: new Date(`${p.createdAt}T00:00:00Z`),
        };
      }),
    )
    .onConflictDoUpdate({
      target: products.slug,
      set: {
        ...excluded(products, [
          "name", "sellerId", "categoryId", "description", "details", "price", "salePrice",
          "currency", "colours", "shipsFrom", "processingTime", "freeShipping", "rating",
          "reviewCount", "createdAt",
        ]),
        updatedAt: sql`now()`,
      },
    })
    .returning({ id: products.id, slug: products.slug });
  const productId = new Map(productRows.map((r) => [r.slug, r.id]));
  const seededProductIds = [...productId.values()];

  // Variants: one per size, or a single size-less row.
  const variantValues = seedProducts.flatMap((p) => {
    const id = productId.get(p.slug)!;
    const sizes = p.sizes ?? [{ label: null, stock: p.stock ?? 0 }];
    return sizes.map((s, position) => ({
      productId: id,
      size: s.label,
      stock: s.stock,
      sku: `${skuPart(p.slug)}-${s.label ? skuPart(s.label) : "OS"}`,
      position,
    }));
  });
  const variantRows = await db
    .insert(productVariants)
    .values(variantValues)
    .onConflictDoUpdate({
      target: [productVariants.productId, productVariants.size],
      set: excluded(productVariants, ["stock", "sku", "position"]),
    })
    .returning({ id: productVariants.id });
  await db.delete(productVariants).where(
    and(
      inArray(productVariants.productId, seededProductIds),
      notInArray(productVariants.id, variantRows.map((r) => r.id)),
    ),
  );

  // Images, in display order.
  const imageValues = seedProducts.flatMap((p) =>
    p.images.map((url, position) => ({
      productId: productId.get(p.slug)!,
      url,
      alt: `${p.name}, photo ${position + 1}`,
      position,
    })),
  );
  const imageRows = await db
    .insert(productImages)
    .values(imageValues)
    .onConflictDoUpdate({
      target: [productImages.productId, productImages.position],
      set: excluded(productImages, ["url", "alt"]),
    })
    .returning({ id: productImages.id });
  await db.delete(productImages).where(
    and(
      inArray(productImages.productId, seededProductIds),
      notInArray(productImages.id, imageRows.map((r) => r.id)),
    ),
  );

  const totals = await Promise.all(
    [categories, sellers, products, productVariants, productImages].map(async (t) => {
      const [row] = await db.select({ n: count() }).from(t);
      return row.n;
    }),
  );
  const [c, s, pr, v, i] = totals;
  console.log(`Seeded. Rows now: categories ${c}, sellers ${s}, products ${pr}, variants ${v}, images ${i}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
