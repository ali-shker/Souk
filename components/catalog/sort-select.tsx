"use client";

import { useCatalogNavigation } from "@/components/catalog/use-catalog-navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SORT_OPTIONS, type CatalogFilters, type SortKey } from "@/lib/catalog";

const ITEMS = SORT_OPTIONS.map((o) => ({ value: o.value, label: o.label }));

export function SortSelect({
  basePath,
  filters,
  extraParams,
}: {
  basePath: string;
  filters: CatalogFilters;
  /** Other query params to keep when the sort changes (e.g. ?category= on a shop page). */
  extraParams?: Record<string, string>;
}) {
  const { navigate } = useCatalogNavigation(basePath);

  return (
    <div className="flex items-center gap-2">
      <span id="sort-label" className="hidden text-sm text-muted-foreground sm:inline">
        Sort by
      </span>
      <Select
        items={ITEMS}
        value={filters.sort}
        onValueChange={(value) => {
          if (value) navigate({ ...filters, sort: value as SortKey }, basePath, extraParams);
        }}
      >
        <SelectTrigger aria-labelledby="sort-label" className="h-10 min-w-44 bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end" alignItemWithTrigger={false}>
          {ITEMS.map((item) => (
            <SelectItem key={item.value} value={item.value} className="min-h-9">
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
