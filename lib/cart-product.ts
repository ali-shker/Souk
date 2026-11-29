import type { CartProduct, Product, Seller } from "@/lib/catalog-types";

/** The slice of a product the client cart keeps. Pure; safe on server and client. */
export function toCartProduct(
  product: Product,
  seller: Pick<Seller, "id" | "name" | "shippingPrice" | "verified">,
): CartProduct {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    colours: product.colours,
    sizes: product.sizes,
    stock: product.stock,
    freeShipping: product.freeShipping,
    image: product.images[0] ?? "",
    seller: {
      id: seller.id,
      name: seller.name,
      shippingPrice: seller.shippingPrice,
      verified: seller.verified,
    },
  };
}
