"use client";

import { Heart } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
import { pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

export function WishlistLink() {
  const { count } = useWishlist();
  return (
    <Link
      href="/wishlist"
      aria-label={`Wishlist, ${pluralize(count, "saved item")}`}
      className={cn(buttonVariants({ variant: "ghost", size: "icon-lg" }), "relative")}
    >
      <Heart aria-hidden="true" />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-1 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-foreground px-1 text-[11px] leading-none font-semibold text-background tabular-nums"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
