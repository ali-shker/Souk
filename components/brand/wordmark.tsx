import Link from "next/link";

import { cn } from "@/lib/utils";

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "rounded-sm font-serif text-[1.75rem] leading-none font-semibold tracking-[-0.02em] text-foreground",
        className,
      )}
    >
      Souk<span className="text-primary" aria-hidden="true">.</span>
      <span className="sr-only">, home</span>
    </Link>
  );
}
