import { Store } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function SellerNotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-5 px-4 py-20 text-center md:py-28">
      <span className="flex size-16 items-center justify-center rounded-full bg-secondary">
        <Store className="size-7 text-muted-foreground" aria-hidden="true" />
      </span>
      <h1 className="text-3xl font-medium md:text-4xl">We couldn’t find that shop</h1>
      <p className="text-muted-foreground">
        The link may be out of date, or the seller may have closed their shop. Plenty of other
        makers are open for business.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/#featured-sellers" className={buttonVariants({ size: "lg" })}>
          Meet our sellers
        </Link>
        <Link href="/shop" className={buttonVariants({ size: "lg", variant: "outline" })}>
          Browse the shop
        </Link>
      </div>
    </div>
  );
}
