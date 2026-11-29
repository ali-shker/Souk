import { PackageOpen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SortSelect } from "@/components/catalog/sort-select";
import { ProductGrid } from "@/components/product/product-card";
import { SellerHero } from "@/components/seller/seller-hero";
import { SellerPolicies } from "@/components/seller/seller-policies";
import { SellerReviews } from "@/components/seller/seller-reviews";
import { ShopCategoryChips } from "@/components/seller/shop-category-chips";
import { buttonVariants } from "@/components/ui/button";
import {
  filterAndSortProducts,
  parseSellerShopParams,
  sellerShopHref,
  type CatalogFilters,
} from "@/lib/catalog";
import { pluralize } from "@/lib/format";
import {
  getCategory,
  getProductsBySeller,
  getSellerBySlug,
  getSellerCategories,
  getSellerReviews,
} from "@/lib/products";

export async function generateMetadata({
  params,
}: PageProps<"/sellers/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const seller = await getSellerBySlug(slug);
  if (!seller) return { title: "Shop not found" };

  const title = `${seller.name}: shop on Souk`;
  return {
    title: { absolute: title },
    description: seller.bio,
    openGraph: {
      title,
      description: seller.bio,
      type: "website",
      images: seller.banner
        ? [{ url: seller.banner, width: 1600, alt: `${seller.name} shop banner` }]
        : undefined,
    },
  };
}

export default async function SellerPage({ params, searchParams }: PageProps<"/sellers/[slug]">) {
  const { slug } = await params;
  const seller = await getSellerBySlug(slug);
  if (!seller) notFound();

  const parsedParams = parseSellerShopParams(await searchParams);
  const basePath = `/sellers/${seller.slug}`;

  const [allItems, categories, reviews, activeCategory] = await Promise.all([
    getProductsBySeller(seller.id),
    getSellerCategories(seller.id),
    getSellerReviews(seller.id, 6),
    parsedParams.category ? getCategory(parsedParams.category) : undefined,
  ]);
  // Unknown categories are ignored (show everything).
  const shopParams = { ...parsedParams, category: activeCategory?.slug };
  const sortOnly: CatalogFilters = { sellers: [], freeShipping: false, sort: shopParams.sort };
  const items = filterAndSortProducts(
    shopParams.category ? allItems.filter((p) => p.category === shopParams.category) : allItems,
    sortOnly,
  );
  const emptyCategoryName = activeCategory?.name;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 pb-8 md:px-6 md:pt-6 lg:px-8">
      <SellerHero seller={seller} />
      <SellerPolicies seller={seller} />

      <section aria-labelledby="items-heading" className="mt-12 lg:mt-16">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="space-y-1">
            <h2 id="items-heading" className="text-2xl font-medium md:text-[2rem]">
              Items
            </h2>
            <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
              {pluralize(items.length, "item")}
            </p>
          </div>
          <SortSelect
            basePath={basePath}
            filters={sortOnly}
            extraParams={shopParams.category ? { category: shopParams.category } : undefined}
          />
        </div>

        <div className="mt-5 border-b pb-5">
          <ShopCategoryChips
            basePath={basePath}
            params={shopParams}
            categories={categories}
            totalCount={allItems.length}
          />
        </div>

        <div className="mt-6">
          {items.length > 0 ? (
            <ProductGrid products={items} />
          ) : (
            <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed px-6 py-16 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-secondary">
                <PackageOpen className="size-6 text-muted-foreground" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <p className="font-serif text-xl">No items in this category</p>
                <p className="text-sm text-muted-foreground">
                  {seller.name} doesn’t have anything in{" "}
                  {emptyCategoryName ? emptyCategoryName.toLowerCase() : "this category"} right now.
                </p>
              </div>
              <Link
                href={sellerShopHref(basePath, { sort: shopParams.sort })}
                scroll={false}
                className={buttonVariants()}
              >
                Show all items
              </Link>
            </div>
          )}
        </div>
      </section>

      <div className="mt-12 lg:mt-16">
        <SellerReviews reviews={reviews} />
      </div>
    </div>
  );
}
