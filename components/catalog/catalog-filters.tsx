"use client";

import { Radio } from "@base-ui/react/radio";
import { Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useCatalogNavigation } from "@/components/catalog/use-catalog-navigation";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import {
  catalogHref,
  clearedFilters,
  countActiveFilters,
  type CatalogFilters as Filters,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";

export type FilterOption = { value: string; label: string };

export type CatalogFiltersProps = {
  basePath: string;
  filters: Filters;
  activeCategory?: string;
  categories: FilterOption[];
  sellers: FilterOption[];
  /** Keeps ids unique when the panel renders twice (sidebar + sheet). */
  idPrefix: string;
};

function FilterGroup({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div role="group" aria-labelledby={id} className="border-b py-5 first:pt-0 last:border-b-0">
      <h3 id={id} className="mb-3 font-sans text-sm font-semibold">
        {title}
      </h3>
      {children}
    </div>
  );
}

const RATING_OPTIONS = [
  { value: "any", label: "Any rating" },
  { value: "4", label: "4 stars & up" },
  { value: "3", label: "3 stars & up" },
];

export function CatalogFilters({
  basePath,
  filters,
  activeCategory,
  categories,
  sellers,
  idPrefix,
}: CatalogFiltersProps) {
  const { navigate, isPending } = useCatalogNavigation(basePath);
  const active = countActiveFilters(filters);
  const id = (name: string) => `${idPrefix}-${name}`;

  const toggleSeller = (sellerId: string, checked: boolean) => {
    const sellersNext = checked
      ? [...filters.sellers, sellerId]
      : filters.sellers.filter((s) => s !== sellerId);
    navigate({ ...filters, sellers: sellersNext });
  };

  return (
    <div aria-busy={isPending} className={cn(isPending && "opacity-70 transition-opacity")}>
      {active > 0 && (
        <div className="mb-5 flex items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">
            {active} {active === 1 ? "filter" : "filters"} applied
          </p>
          <Button
            type="button"
            variant="link"
            size="sm"
            className="h-auto px-0"
            onClick={() => navigate(clearedFilters(filters))}
          >
            Clear all
          </Button>
        </div>
      )}

      <FilterGroup id={id("category")} title="Category">
        <ul className="space-y-1">
          {[{ value: "", label: "All categories" }, ...categories].map((category) => {
            const path = category.value ? `/shop/${category.value}` : "/shop";
            const isActive = (activeCategory ?? "") === category.value;
            return (
              <li key={category.value || "all"}>
                <Link
                  href={catalogHref(path, filters)}
                  scroll={false}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-9 items-center rounded-sm text-sm text-muted-foreground hover:text-foreground",
                    isActive && "font-semibold text-foreground",
                  )}
                >
                  {category.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </FilterGroup>

      <FilterGroup id={id("seller")} title="Seller">
        <ul className="space-y-1">
          {sellers.map((seller) => (
            <li key={seller.value}>
              <label className="flex min-h-9 cursor-pointer items-center gap-3 text-sm">
                <Checkbox
                  checked={filters.sellers.includes(seller.value)}
                  onCheckedChange={(checked) => toggleSeller(seller.value, checked)}
                />
                {seller.label}
              </label>
            </li>
          ))}
        </ul>
      </FilterGroup>

      <FilterGroup id={id("price")} title="Price (USD)">
        <PriceRange
          key={`${filters.min ?? ""}-${filters.max ?? ""}`}
          idPrefix={idPrefix}
          min={filters.min}
          max={filters.max}
          onApply={(min, max) => navigate({ ...filters, min, max })}
        />
      </FilterGroup>

      <FilterGroup id={id("rating")} title="Minimum rating">
        <RadioGroup
          aria-labelledby={id("rating")}
          value={filters.rating ? String(filters.rating) : "any"}
          onValueChange={(value) =>
            navigate({
              ...filters,
              rating: value === "4" ? 4 : value === "3" ? 3 : undefined,
            })
          }
          className="gap-1"
        >
          {RATING_OPTIONS.map((option) => (
            <label key={option.value} className="flex min-h-9 cursor-pointer items-center gap-3 text-sm">
              <Radio.Root
                value={option.value}
                className="relative flex size-4 shrink-0 items-center justify-center rounded-full border border-input outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-checked:border-primary data-checked:bg-primary"
              >
                <Radio.Indicator className="size-1.5 rounded-full bg-primary-foreground" />
              </Radio.Root>
              <span className="flex items-center gap-1">
                {option.value !== "any" && (
                  <Star className="size-3.5 fill-current text-star" aria-hidden="true" />
                )}
                {option.label}
              </span>
            </label>
          ))}
        </RadioGroup>
      </FilterGroup>

      <FilterGroup id={id("shipping")} title="Shipping">
        <label className="flex min-h-9 cursor-pointer items-center justify-between gap-3 text-sm">
          Free shipping only
          <Switch
            checked={filters.freeShipping}
            onCheckedChange={(checked) => navigate({ ...filters, freeShipping: checked })}
          />
        </label>
      </FilterGroup>
    </div>
  );
}

function PriceRange({
  idPrefix,
  min,
  max,
  onApply,
}: {
  idPrefix: string;
  min?: number;
  max?: number;
  onApply: (min?: number, max?: number) => void;
}) {
  const [minValue, setMinValue] = useState(min?.toString() ?? "");
  const [maxValue, setMaxValue] = useState(max?.toString() ?? "");

  const parse = (v: string) => {
    if (v.trim() === "") return undefined;
    const n = Math.floor(Number(v));
    return Number.isFinite(n) && n >= 0 ? n : undefined;
  };

  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        let lo = parse(minValue);
        let hi = parse(maxValue);
        if (lo !== undefined && hi !== undefined && lo > hi) [lo, hi] = [hi, lo];
        onApply(lo, hi);
      }}
    >
      <div className="min-w-0 flex-1 space-y-1">
        <label htmlFor={`${idPrefix}-min`} className="text-xs text-muted-foreground">
          Min
        </label>
        <input
          id={`${idPrefix}-min`}
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="$0"
          value={minValue}
          onChange={(e) => setMinValue(e.target.value)}
          className="h-10 w-full rounded-md border border-input bg-card px-3 text-base tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring md:text-sm"
        />
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <label htmlFor={`${idPrefix}-max`} className="text-xs text-muted-foreground">
          Max
        </label>
        <input
          id={`${idPrefix}-max`}
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="Any"
          value={maxValue}
          onChange={(e) => setMaxValue(e.target.value)}
          className="h-10 w-full rounded-md border border-input bg-card px-3 text-base tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring md:text-sm"
        />
      </div>
      <Button type="submit" variant="secondary" className="shrink-0">
        Apply
      </Button>
    </form>
  );
}
