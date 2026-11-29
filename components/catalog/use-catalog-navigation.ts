"use client";

import { useRouter } from "next/navigation";
import { useCallback, useTransition } from "react";

import { catalogHref, type CatalogFilters } from "@/lib/catalog";

/** Pushes filter changes into the URL without scrolling to the top. */
export function useCatalogNavigation(basePath: string) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const navigate = useCallback(
    (next: CatalogFilters, path = basePath, extraParams?: Record<string, string>) => {
      let href = catalogHref(path, next);
      if (extraParams && Object.keys(extraParams).length > 0) {
        const [pathname, query = ""] = href.split("?");
        const params = new URLSearchParams(query);
        for (const [key, value] of Object.entries(extraParams)) params.set(key, value);
        href = `${pathname}?${params.toString()}`;
      }
      startTransition(() => {
        router.replace(href, { scroll: false });
      });
    },
    [router, basePath],
  );

  return { navigate, isPending };
}
