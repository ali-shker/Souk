"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import NextLink from "next/link";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import type { NavCategory } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function MegaMenu({ categories }: { categories: NavCategory[] }) {
  return (
    <NavigationMenu className="max-w-none justify-start" aria-label="Shop by category">
      <NavigationMenuList className="-ml-2.5 justify-start gap-1">
        <NavigationMenuItem>
          <NavigationMenuLink
            render={<NextLink href="/shop" />}
            className={cn(navigationMenuTriggerStyle(), "font-medium")}
          >
            Shop all
          </NavigationMenuLink>
        </NavigationMenuItem>

        {categories.map((category) => (
          <NavigationMenuItem key={category.slug}>
            <NavigationMenuTrigger>{category.name}</NavigationMenuTrigger>
            <NavigationMenuContent className="w-[min(56rem,calc(100vw-4rem))] p-6">
              <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_13rem] gap-8">
                <div className="space-y-3">
                  <p className="font-serif text-2xl leading-tight">{category.name}</p>
                  <p className="text-sm text-muted-foreground">{category.description}</p>
                  <NavigationMenuLink
                    render={<NextLink href={`/shop/${category.slug}`} />}
                    className="-ml-2 w-fit font-medium text-primary"
                  >
                    Browse all {category.name.toLowerCase()}
                    <ArrowRight aria-hidden="true" />
                  </NavigationMenuLink>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">Sellers</p>
                  <ul className="space-y-0.5">
                    {category.sellers.map((seller) => (
                      <li key={seller.id}>
                        <NavigationMenuLink
                          render={
                            <NextLink href={`/shop/${category.slug}?seller=${seller.id}`} />
                          }
                          className="-ml-2"
                        >
                          {seller.name}
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </div>

                {category.featured && (
                  <NavigationMenuLink
                    render={<NextLink href={`/products/${category.featured.slug}`} />}
                    className="flex-col items-start gap-2 p-0 hover:bg-transparent focus:bg-transparent"
                  >
                    <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-md bg-muted">
                      <Image
                        src={category.featured.image}
                        alt=""
                        fill
                        sizes="208px"
                        className="object-cover"
                      />
                    </span>
                    <span className="block text-sm leading-snug font-medium">
                      {category.featured.name}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      Top rated · {category.featured.sellerName}
                    </span>
                  </NavigationMenuLink>
                )}
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
