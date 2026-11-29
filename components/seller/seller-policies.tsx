import { RotateCcw, Truck } from "lucide-react";

import { formatPrice } from "@/lib/format";
import type { Seller } from "@/lib/catalog-types";

export function SellerPolicies({ seller }: { seller: Seller }) {
  return (
    <section aria-labelledby="policies-heading" className="mt-10">
      <h2 id="policies-heading" className="sr-only">
        Shop policies
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex gap-4 rounded-lg border bg-card p-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">
            <Truck className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h3 className="font-sans text-sm font-semibold">Shipping</h3>
            <p className="text-sm text-muted-foreground">
              {formatPrice(seller.shippingPrice)} flat rate per order, however many items you buy
              from {seller.name}. Items marked “Free shipping” ship free.
            </p>
          </div>
        </div>
        <div className="flex gap-4 rounded-lg border bg-card p-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">
            <RotateCcw className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h3 className="font-sans text-sm font-semibold">Returns</h3>
            <p className="text-sm text-muted-foreground">{seller.returnPolicy}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
