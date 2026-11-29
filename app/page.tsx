import Image from "next/image";
import Link from "next/link";

import { SectionHeading } from "@/components/home/section-heading";
import { ProductGrid } from "@/components/product/product-card";
import { SellerCard } from "@/components/seller/seller-card";
import { buttonVariants } from "@/components/ui/button";
import { HERO_IMAGE } from "@/lib/mock-data";
import { getCategories, getNewArrivals, getSellers } from "@/lib/products";
import { cn } from "@/lib/utils";

export const revalidate = 3600;

export default async function HomePage() {
  const [categories, sellers, newArrivals] = await Promise.all([
    getCategories(),
    getSellers(),
    getNewArrivals(8),
  ]);

  return (
    <>
      {/* Hero */}
      <section aria-labelledby="hero-heading" className="border-b">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 md:px-6 md:py-14 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-20">
          <div className="max-w-xl space-y-6">
            <h1
              id="hero-heading"
              className="text-[2.5rem] leading-[1.1] font-medium tracking-[-0.01em] md:text-[4rem] md:leading-[1.06]"
            >
              Made by hand. Sold by LOVE.
            </h1>
            <p className="text-base text-muted-foreground md:text-lg">
              Souk brings together independent makers, small studios and boutiques, so every
              purchase goes straight to the person behind the work.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/shop" className={buttonVariants({ size: "lg" })}>
                Start shopping
              </Link>
              <Link
                href="#featured-sellers"
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                Meet the sellers
              </Link>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted lg:aspect-[5/4]">
            <Image
              src={HERO_IMAGE}
              alt="A small boutique with linen shirts on wooden rails and soft pendant lighting"
              fill
              preload
              loading="eager"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section
        aria-labelledby="categories-heading"
        className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8 lg:py-20"
      >
        <SectionHeading id="categories-heading" title="Shop by category" />
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-6">
          {categories.map((category) => (
            <li key={category.slug}>
              <Link
                href={`/shop/${category.slug}`}
                className="group block rounded-lg outline-offset-4"
              >
                <span className="relative block aspect-square overflow-hidden rounded-lg bg-muted">
                  <Image
                    src={category.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 16vw, (min-width: 768px) 33vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                  />
                </span>
                <span className="mt-2 block text-sm font-medium md:text-base">{category.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured sellers */}
      <section aria-labelledby="featured-sellers" className="border-y bg-card">
        <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8 lg:py-20">
          <SectionHeading
            id="featured-sellers"
            title="Featured sellers"
            description="The studios and boutiques behind this month's favourites."
          />
          <ul
            className={cn(
              "-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2",
              "md:mx-0 md:grid md:snap-none md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0 xl:grid-cols-6",
            )}
          >
            {sellers.map((seller) => (
              <li key={seller.id} className="w-[70%] shrink-0 snap-start sm:w-[45%] md:w-auto">
                <SellerCard seller={seller} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* New arrivals */}
      <section
        aria-labelledby="new-arrivals-heading"
        className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8 lg:py-20"
      >
        <SectionHeading
          id="new-arrivals-heading"
          title="New arrivals"
          description="Fresh from the workbench."
          action={{ href: "/shop?sort=newest", label: "View all" }}
        />
        <ProductGrid products={newArrivals} />
      </section>
    </>
  );
}
