import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-5 px-4 py-20 text-center md:py-28">
      <p className="font-serif text-6xl text-primary">404</p>
      <h1 className="text-3xl font-medium md:text-4xl">This page doesn’t exist</h1>
      <p className="text-muted-foreground">
        The link may be broken, or the page may have moved.
      </p>
      <Link href="/shop" className={buttonVariants({ size: "lg" })}>
        Browse the shop
      </Link>
    </div>
  );
}
