/** Catalog types shared by server queries and client components. No runtime code. */

/** A category slug, e.g. "fashion". Categories live in the database. */
export type CategorySlug = string;

export type Category = {
  id: string;
  slug: CategorySlug;
  name: string;
  description: string;
  image: string;
};

export type Seller = {
  id: string;
  slug: string;
  name: string;
  city: string;
  avatar: string;
  /** Wide shop banner (decorative). */
  banner: string | null;
  /** Year the shop opened on Souk. */
  joinedYear: number;
  rating: number;
  salesCount: number;
  verified: boolean;
  bio: string;
  returnPolicy: string;
  /** Flat shipping per order from this seller, in cents. */
  shippingPrice: number;
};

export type Colour = { name: string; hex: string };

export type SizeOption = { label: string; stock: number };

export type ProductDetails = {
  material: string;
  care: string;
  dimensions?: string;
  fit?: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  sellerId: string;
  sellerSlug: string;
  sellerName: string;
  category: CategorySlug;
  /** Current price in cents. */
  price: number;
  /** Original price in cents when the product is on sale. */
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  freeShipping: boolean;
  /** ISO timestamp the listing went live; drives "newest" sorting. */
  createdAt: string;
  /** Image URLs in display order. */
  images: string[];
  colours: Colour[];
  /** Only for products that come in sizes. */
  sizes?: SizeOption[];
  /** Stock for products without sizes. */
  stock?: number;
  description: string;
  details: ProductDetails;
  shipsFrom: string;
  processingTime: string;
};

export type Review = {
  id: string;
  productSlug: string;
  author: string;
  rating: number;
  /** ISO date. */
  date: string;
  text: string;
};

/** The slice of a product the client-side cart needs. */
export type CartProduct = Pick<
  Product,
  "id" | "slug" | "name" | "price" | "compareAtPrice" | "colours" | "sizes" | "stock" | "freeShipping"
> & {
  image: string;
  seller: Pick<Seller, "id" | "name" | "shippingPrice" | "verified">;
};
