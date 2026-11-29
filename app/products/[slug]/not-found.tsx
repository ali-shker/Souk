import { PackageSearch } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function ProductNotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-5 px-4 py-20 text-center md:py-28">
      <span className="flex size-16 items-center justify-center rounded-full bg-secondary">
        <PackageSearch className="size-7 text-muted-foreground" aria-hidden="true" />
      </span>
      <h1 className="text-3xl font-medium md:text-4xl">We couldn’t find that product</h1>
      <p className="text-muted-foreground">
        It may have sold out, or the seller may have taken it down. There’s plenty more to
        discover in the shop.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/shop" className={buttonVariants({ size: "lg" })}>
          Back to the shop
        </Link>
        <Link href="/" className={buttonVariants({ size: "lg", variant: "outline" })}>
          Go to the home page
        </Link>
      </div>
    </div>
  );
}
