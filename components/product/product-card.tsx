import Image from "next/image";
import Link from "next/link";

import { Price } from "@/components/product/price";
import { StarRating } from "@/components/product/star-rating";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import type { Product } from "@/lib/mock-data";
import { getSellerById } from "@/lib/products";
import { cn } from "@/lib/utils";

type ProductCardProps = {
  product: Product;
  /** Load the first image eagerly (above-the-fold cards). */
  priority?: boolean;
  className?: string;
};

const SIZES = "(min-width: 1280px) 300px, (min-width: 768px) 33vw, 50vw";

export function ProductCard({ product, priority = false, className }: ProductCardProps) {
  const seller = getSellerById(product.sellerId);
  const onSale = product.compareAtPrice !== undefined && product.compareAtPrice > product.price;

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-lg outline-offset-4 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring",
        className,
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-muted">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes={SIZES}
          preload={priority}
          loading={priority ? "eager" : "lazy"}
          className="object-cover transition-opacity duration-300 group-hover:opacity-0 group-has-[a:focus-visible]:opacity-0 motion-reduce:transition-none"
        />
        <Image
          src={product.images[1]}
          alt=""
          fill
          sizes={SIZES}
          className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-has-[a:focus-visible]:opacity-100 motion-reduce:transition-none"
        />
        {onSale && (
          <span className="absolute top-2 left-2 rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
            Sale
          </span>
        )}
      </div>

      <WishlistButton
        productId={product.id}
        productName={product.name}
        className="absolute top-2 right-2 z-10"
      />

      <div className="mt-3 flex flex-1 flex-col gap-1">
        {seller && <p className="truncate text-xs text-muted-foreground">{seller.name}</p>}
        <h3 className="line-clamp-2 font-sans text-sm leading-snug font-medium">
          <Link
            href={`/products/${product.slug}`}
            className="outline-none after:absolute after:inset-0 after:rounded-lg"
          >
            {product.name}
          </Link>
        </h3>
        <Price price={product.price} compareAtPrice={product.compareAtPrice} />
        <StarRating rating={product.rating} reviewCount={product.reviewCount} />
        {product.freeShipping && (
          <span className="mt-1 w-fit rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
            Free shipping
          </span>
        )}
      </div>
    </article>
  );
}

export function ProductGrid({
  products,
  className,
  priorityCount = 0,
}: {
  products: Product[];
  className?: string;
  priorityCount?: number;
}) {
  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-4 xl:grid-cols-4 xl:gap-x-6",
        className,
      )}
    >
      {products.map((product, i) => (
        <li key={product.id} className="min-w-0">
          <ProductCard product={product} priority={i < priorityCount} />
        </li>
      ))}
    </ul>
  );
}
