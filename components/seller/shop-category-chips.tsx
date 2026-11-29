import Link from "next/link";

import { pluralize } from "@/lib/format";
import { sellerShopHref, type SellerShopParams } from "@/lib/catalog";
import type { SellerCategory } from "@/lib/products";
import { cn } from "@/lib/utils";

type ShopCategoryChipsProps = {
  basePath: string;
  params: SellerShopParams;
  categories: SellerCategory[];
  totalCount: number;
};

/** Category filter as plain links, so it works without JavaScript and keeps ?sort=. */
export function ShopCategoryChips({ basePath, params, categories, totalCount }: ShopCategoryChipsProps) {
  const chips = [
    { slug: undefined, name: "All items", count: totalCount },
    ...categories,
  ];

  return (
    <nav aria-label="Filter items by category">
      <ul className="flex flex-wrap gap-2">
        {chips.map((chip) => {
          const active = params.category === chip.slug;
          return (
            <li key={chip.slug ?? "all"}>
              <Link
                href={sellerShopHref(basePath, { ...params, category: chip.slug })}
                scroll={false}
                aria-current={active ? "page" : undefined}
                aria-label={`${chip.name}, ${pluralize(chip.count, "item")}`}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-full border border-input px-4 text-sm font-medium transition-colors hover:border-foreground",
                  active && "border-foreground bg-foreground text-background",
                )}
              >
                {chip.name}
                <span
                  aria-hidden="true"
                  className={cn("tabular-nums", active ? "text-background/80" : "text-muted-foreground")}
                >
                  {chip.count}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
