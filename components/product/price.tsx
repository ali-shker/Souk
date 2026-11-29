import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

type PriceProps = {
  price: number;
  compareAtPrice?: number;
  size?: "sm" | "lg";
  className?: string;
};

export function Price({ price, compareAtPrice, size = "sm", className }: PriceProps) {
  const onSale = compareAtPrice !== undefined && compareAtPrice > price;
  return (
    <p
      className={cn(
        "flex flex-wrap items-baseline gap-x-2 tabular-nums",
        size === "lg" ? "text-2xl" : "text-sm",
        className,
      )}
    >
      {onSale ? (
        <>
          <span className="font-semibold text-sale">
            <span className="sr-only">Sale price </span>
            {formatPrice(price)}
          </span>
          <s className={cn("text-muted-foreground", size === "lg" ? "text-base" : "text-xs")}>
            <span className="sr-only">Original price </span>
            {formatPrice(compareAtPrice)}
          </s>
        </>
      ) : (
        <span className="font-semibold">{formatPrice(price)}</span>
      )}
    </p>
  );
}
