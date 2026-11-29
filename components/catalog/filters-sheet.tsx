"use client";

import { SlidersHorizontal } from "lucide-react";

import { CatalogFilters, type CatalogFiltersProps } from "@/components/catalog/catalog-filters";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { countActiveFilters } from "@/lib/catalog";
import { pluralize } from "@/lib/format";

export function FiltersSheet({
  resultCount,
  ...filterProps
}: Omit<CatalogFiltersProps, "idPrefix"> & { resultCount: number }) {
  const active = countActiveFilters(filterProps.filters);

  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>
        <SlidersHorizontal aria-hidden="true" />
        Filters
        {active > 0 && (
          <span className="ml-0.5 rounded-full bg-primary px-1.5 text-xs leading-5 text-primary-foreground tabular-nums">
            {active}
            <span className="sr-only"> applied</span>
          </span>
        )}
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[88dvh] gap-0 rounded-t-xl">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="font-serif text-xl">Filters</SheetTitle>
          <SheetDescription>Results update as you choose.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <CatalogFilters {...filterProps} idPrefix="sheet" />
        </div>
        <SheetFooter className="border-t bg-card px-5 py-4">
          <SheetClose render={<Button size="lg" className="w-full" />}>
            Show {pluralize(resultCount, "result")}
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
