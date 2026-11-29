// Drizzle table definitions. Catalog tables only for now; users, sessions,
// orders etc. come later, including the tables Better Auth needs (generate
// them with the Better Auth CLI).

import { relations, sql } from "drizzle-orm";
import {
  boolean,
  char,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import type { Colour, ProductDetails } from "../lib/catalog-types";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

/* ------------------------------------------------------------------ */
/* Tables                                                              */
/* ------------------------------------------------------------------ */

export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  image: text("image").notNull(),
  /** Display order in menus, footer and chips. */
  position: integer("position").notNull().default(0),
});

export const sellers = pgTable(
  "sellers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    city: text("city").notNull(),
    bio: text("bio").notNull().default(""),
    avatar: text("avatar").notNull(),
    banner: text("banner"),
    rating: numeric("rating", { precision: 2, scale: 1, mode: "number" }).notNull().default(0),
    salesCount: integer("sales_count").notNull().default(0),
    verified: boolean("verified").notNull().default(false),
    returnPolicy: text("return_policy").notNull().default(""),
    /** Flat shipping per order from this seller, in cents. */
    shippingPrice: integer("shipping_price").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [
    check("sellers_rating_range", sql`${t.rating} between 0 and 5`),
    check("sellers_sales_count_nonneg", sql`${t.salesCount} >= 0`),
    check("sellers_shipping_price_nonneg", sql`${t.shippingPrice} >= 0`),
  ],
);

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sellerId: uuid("seller_id")
      .notNull()
      .references(() => sellers.id, { onDelete: "restrict" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    details: jsonb("details").$type<ProductDetails>().notNull().default(sql`'{}'::jsonb`),
    /** Regular price in cents. */
    price: integer("price").notNull(),
    /** Discounted price in cents while on sale. */
    salePrice: integer("sale_price"),
    currency: char("currency", { length: 3 }).notNull().default("USD"),
    colours: jsonb("colours").$type<Colour[]>().notNull().default(sql`'[]'::jsonb`),
    shipsFrom: text("ships_from").notNull(),
    processingTime: text("processing_time").notNull(),
    freeShipping: boolean("free_shipping").notNull().default(false),
    rating: numeric("rating", { precision: 2, scale: 1, mode: "number" }).notNull().default(0),
    reviewCount: integer("review_count").notNull().default(0),
    featured: boolean("featured").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("products_seller_id_idx").on(t.sellerId),
    index("products_category_id_idx").on(t.categoryId),
    index("products_created_at_idx").on(t.createdAt.desc()),
    index("products_featured_idx").on(t.featured).where(sql`${t.featured}`),
    check("products_price_nonneg", sql`${t.price} >= 0`),
    check(
      "products_sale_price_valid",
      sql`${t.salePrice} is null or (${t.salePrice} >= 0 and ${t.salePrice} < ${t.price})`,
    ),
    check("products_currency_format", sql`${t.currency} ~ '^[A-Z]{3}$'`),
    check("products_rating_range", sql`${t.rating} between 0 and 5`),
    check("products_review_count_nonneg", sql`${t.reviewCount} >= 0`),
  ],
);

export const productVariants = pgTable(
  "product_variants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    /** null for one-size products (a single variant row). */
    size: text("size"),
    stock: integer("stock").notNull().default(0),
    sku: text("sku").notNull().unique(),
    /** Display order of sizes (labels like "S/M", "7", "8 × 10 in" don't sort). */
    position: integer("position").notNull().default(0),
  },
  (t) => [
    unique("product_variants_product_size_uq").on(t.productId, t.size).nullsNotDistinct(),
    check("product_variants_stock_nonneg", sql`${t.stock} >= 0`),
    check("product_variants_position_nonneg", sql`${t.position} >= 0`),
  ],
);

export const productImages = pgTable(
  "product_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt: text("alt").notNull().default(""),
    position: integer("position").notNull(),
  },
  (t) => [
    unique("product_images_product_position_uq").on(t.productId, t.position),
    check("product_images_position_nonneg", sql`${t.position} >= 0`),
  ],
);

/* ------------------------------------------------------------------ */
/* Relations                                                           */
/* ------------------------------------------------------------------ */

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const sellersRelations = relations(sellers, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  seller: one(sellers, { fields: [products.sellerId], references: [sellers.id] }),
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  variants: many(productVariants),
  images: many(productImages),
}));

export const productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, { fields: [productVariants.productId], references: [products.id] }),
}));

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, { fields: [productImages.productId], references: [products.id] }),
}));
