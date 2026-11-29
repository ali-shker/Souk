import { SearchX } from "lucide-react";
import Link from "next/link";

import { CatalogFilters } from "@/components/catalog/catalog-filters";
import { FiltersSheet } from "@/components/catalog/filters-sheet";
import { SortSelect } from "@/components/catalog/sort-select";
import { ProductGrid } from "@/components/product/product-card";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { buttonVariants } from "@/components/ui/button";
import {
  catalogHref,
  clearedFilters,
  filterAndSortProducts,
  parseCatalogParams,
  type RawSearchParams,
} from "@/lib/catalog";
import { pluralize } from "@/lib/format";
import type { Category } from "@/lib/catalog-types";
import { getCategories, getProducts, getProductsByCategory, getSellers } from "@/lib/products";

type CatalogViewProps = {
  category?: Category;
  searchParams: RawSearchParams;
};

export async function CatalogView({ category, searchParams }: CatalogViewProps) {
  const filters = parseCatalogParams(searchParams);
  const basePath = category ? `/shop/${category.slug}` : "/shop";
  const [pool, categories, sellers] = await Promise.all([
    category ? getProductsByCategory(category.slug) : getProducts(),
    getCategories(),
    getSellers(),
  ]);
  const results = filterAndSortProducts(pool, filters);

  const filterProps = {
    basePath,
    filters,
    activeCategory: category?.slug,
    categories: categories.map((c) => ({ value: c.slug, label: c.name })),
    sellers: sellers.map((s) => ({ value: s.slug, label: s.name })),
  };

  const title = category?.name ?? "Shop all";

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8 lg:px-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          {category ? (
            <>
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/shop" />}>Shop</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{category.name}</BreadcrumbPage>
              </BreadcrumbItem>
            </>
          ) : (
            <BreadcrumbItem>
              <BreadcrumbPage>Shop</BreadcrumbPage>
            </BreadcrumbItem>
          )}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="mt-4 max-w-2xl space-y-2">
        <h1 className="text-[2rem] leading-tight font-medium md:text-[2.75rem]">{title}</h1>
        <p className="text-muted-foreground">
          {filters.q ? (
            <>
              Results for <span className="font-medium text-foreground">“{filters.q}”</span>
            </>
          ) : (
            (category?.description ??
            "Everything from every seller, in one place.")
          )}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
          {pluralize(results.length, "product")}
        </p>
        <div className="flex items-center gap-2">
          <div className="lg:hidden">
            <FiltersSheet {...filterProps} resultCount={results.length} />
          </div>
          <SortSelect basePath={basePath} filters={filters} />
        </div>
      </div>

      <div className="mt-6 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <aside aria-labelledby="filters-heading" className="hidden lg:block">
          <div className="sticky top-36">
            <h2 id="filters-heading" className="sr-only">
              Filters
            </h2>
            <CatalogFilters {...filterProps} idPrefix="sidebar" />
          </div>
        </aside>

        <section aria-labelledby="results-heading">
          <h2 id="results-heading" className="sr-only">
            Products
          </h2>
          {results.length > 0 ? (
            <ProductGrid
              products={results}
              priorityCount={4}
              className="lg:grid-cols-3 xl:grid-cols-3"
            />
          ) : (
            <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed px-6 py-16 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-secondary">
                <SearchX className="size-6 text-muted-foreground" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <p className="font-serif text-xl">No products match these filters</p>
                <p className="text-sm text-muted-foreground">
                  Try removing a filter or widening the price range.
                </p>
              </div>
              <Link
                href={catalogHref(basePath, clearedFilters(filters))}
                scroll={false}
                className={buttonVariants()}
              >
                Clear filters
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
