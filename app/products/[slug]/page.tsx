import { Star, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Price } from "@/components/product/price";
import { ProductAccordions } from "@/components/product/product-accordions";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductRow } from "@/components/product/product-row";
import { PurchaseForm } from "@/components/product/purchase-form";
import { ReviewsSection } from "@/components/product/reviews-section";
import { StarRating } from "@/components/product/star-rating";
import { SellerBadge } from "@/components/seller/seller-badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import {
  getCategory,
  getMoreFromSeller,
  getProductBySlug,
  getProducts,
  getRatingSummary,
  getRelatedProducts,
  getReviews,
  getSellerById,
} from "@/lib/products";

export const revalidate = 3600;

export async function generateStaticParams() {
  // Without a database (e.g. CI builds), render product pages on demand instead.
  if (!process.env.DATABASE_URL) return [];
  return (await getProducts()).map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };

  const title = `${product.name} by ${product.sellerName}`;
  return {
    title,
    description: product.description,
    openGraph: {
      title,
      description: product.description,
      type: "website",
      images: product.images[0]
        ? [{ url: product.images[0], width: 1200, height: 1500, alt: product.name }]
        : undefined,
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [seller, category, moreFromSeller, related] = await Promise.all([
    getSellerById(product.sellerId),
    getCategory(product.category),
    getMoreFromSeller(product, 4),
    getRelatedProducts(product, 4),
  ]);
  if (!seller || !category) notFound();

  const reviews = getReviews(product.slug);
  const summary = getRatingSummary(product);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-28 md:px-6 lg:px-8 lg:pb-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href={`/shop/${category.slug}`} />}>
              {category.name}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate">{product.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_28rem] xl:gap-16">
        <ProductGallery images={product.images} name={product.name} />

        <div className="space-y-6 lg:sticky lg:top-32 lg:self-start">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <SellerBadge seller={seller} link />
              <span className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
                <Star className="size-3.5 fill-current text-star" aria-hidden="true" />
                {seller.rating.toFixed(1)}
                <span className="sr-only"> out of 5</span> seller rating
              </span>
            </div>
            <h1 className="text-[1.75rem] leading-tight font-medium md:text-4xl">{product.name}</h1>
            <Price price={product.price} compareAtPrice={product.compareAtPrice} size="lg" />
            <a
              href="#reviews"
              className="inline-flex rounded-sm underline-offset-4 hover:underline [&>span]:text-sm"
            >
              <StarRating rating={product.rating} reviewCount={product.reviewCount} size="md" />
            </a>
            {product.freeShipping && (
              <p>
                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
                  Free shipping
                </span>
              </p>
            )}
          </div>

          <PurchaseForm product={product} seller={seller} />

          <WishlistButton productId={product.id} productName={product.name} variant="inline" />

          <p className="flex items-start gap-2 text-sm">
            <Truck className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>
              Ships from {product.shipsFrom} · {product.processingTime}
            </span>
          </p>

          <ProductAccordions product={product} seller={seller} />
        </div>
      </div>

      <ReviewsSection product={product} reviews={reviews} summary={summary} />

      <ProductRow
        id="more-from-seller"
        title={`More from ${seller.name}`}
        products={moreFromSeller}
      />
      <ProductRow
        id="you-may-also-like"
        title="You may also like"
        products={related}
        action={{ href: `/shop/${category.slug}`, label: `More ${category.name.toLowerCase()}` }}
      />
    </div>
  );
}
