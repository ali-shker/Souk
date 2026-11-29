import { Star, StarHalf } from "lucide-react";

import { formatCount } from "@/lib/format";
import { cn } from "@/lib/utils";

type StarsProps = { rating: number; className?: string; size?: "sm" | "md" };

/** Decorative stars; always pair with a text equivalent. */
export function Stars({ rating, className, size = "sm" }: StarsProps) {
  const rounded = Math.round(rating * 2) / 2;
  const iconSize = size === "md" ? "size-4" : "size-3.5";
  return (
    <span className={cn("inline-flex items-center gap-0.5 text-star", className)} aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => {
        const value = i + 1;
        if (rounded >= value) {
          return <Star key={i} className={cn(iconSize, "fill-current")} />;
        }
        if (rounded === value - 0.5) {
          return (
            <span key={i} className={cn("relative", iconSize)}>
              <Star className={cn(iconSize, "absolute inset-0 opacity-30")} />
              <StarHalf className={cn(iconSize, "absolute inset-0 fill-current")} />
            </span>
          );
        }
        return <Star key={i} className={cn(iconSize, "opacity-30")} />;
      })}
    </span>
  );
}

type StarRatingProps = {
  rating: number;
  reviewCount?: number;
  className?: string;
  size?: "sm" | "md";
};

export function StarRating({ rating, reviewCount, className, size = "sm" }: StarRatingProps) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs text-muted-foreground", className)}>
      <Stars rating={rating} size={size} />
      <span className="sr-only">
        Rated {rating.toFixed(1)} out of 5
        {reviewCount !== undefined ? `, ${formatCount(reviewCount)} reviews` : ""}
      </span>
      <span aria-hidden="true" className="tabular-nums">
        {rating.toFixed(1)}
        {reviewCount !== undefined ? ` (${formatCount(reviewCount)})` : ""}
      </span>
    </span>
  );
}
