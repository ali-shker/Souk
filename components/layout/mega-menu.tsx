"use client";

import { ArrowRight } from "lucide-react";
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
            <NavigationMenuContent className="w-[min(26rem,calc(100vw-4rem))] p-6">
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
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
