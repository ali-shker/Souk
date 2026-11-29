"use client";

import { Heart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
import { cn } from "@/lib/utils";

type WishlistButtonProps = {
  productId: string;
  productName: string;
  variant?: "overlay" | "inline";
  className?: string;
};

export function WishlistButton({
  productId,
  productName,
  variant = "overlay",
  className,
}: WishlistButtonProps) {
  const { has, toggle } = useWishlist();
  const saved = has(productId);

  if (variant === "inline") {
    return (
      <Button
        type="button"
        variant="outline"
        size="lg"
        aria-pressed={saved}
        onClick={() => toggle(productId)}
        className={cn("w-full", className)}
      >
        <Heart className={cn(saved && "fill-primary text-primary")} aria-hidden="true" />
        {saved ? "Saved to wishlist" : "Save to wishlist"}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-pressed={saved}
      aria-label={`Save ${productName} to wishlist`}
      onClick={() => toggle(productId)}
      className={cn(
        "rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur hover:bg-background",
        className,
      )}
    >
      <Heart className={cn("size-[18px]", saved && "fill-primary text-primary")} aria-hidden="true" />
    </Button>
  );
}
