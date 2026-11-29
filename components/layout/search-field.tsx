import { Search } from "lucide-react";

import { cn } from "@/lib/utils";

/** Plain GET form to /shop?q=…; works without JavaScript. */
export function SearchField({ id, className }: { id: string; className?: string }) {
  return (
    <form action="/shop" method="get" role="search" className={cn("relative w-full", className)}>
      <label htmlFor={id} className="sr-only">
        Search Souk
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id={id}
        name="q"
        type="search"
        placeholder="Search for handmade, vintage, one-of-a-kind…"
        autoComplete="off"
        className="h-11 w-full rounded-full border border-input bg-card pr-4 pl-10 text-base text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring md:text-sm"
      />
    </form>
  );
}
