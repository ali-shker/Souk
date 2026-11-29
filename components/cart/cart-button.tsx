"use client";

import { ShoppingBag } from "lucide-react";

import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { pluralize } from "@/lib/format";

export function CartButton() {
  const { count, setOpen, announcement } = useCart();

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-lg"
        className="relative"
        aria-label={`Cart, ${pluralize(count, "item")}`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <ShoppingBag aria-hidden="true" />
        {count > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-1 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[11px] leading-none font-semibold text-primary-foreground tabular-nums"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </Button>
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </>
  );
}
