import { LoadingRegion, ProductGridSkeleton } from "@/components/product/product-card-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function SellerLoading() {
  return (
    <LoadingRegion label="Loading shop">
      <div className="mx-auto max-w-7xl px-4 pt-4 pb-8 md:px-6 md:pt-6 lg:px-8">
        <Skeleton className="aspect-[3/1] w-full rounded-xl md:aspect-[4/1]" />
        <div className="flex flex-col gap-3 px-1 md:flex-row md:gap-6 md:px-6">
          <Skeleton className="-mt-12 size-24 rounded-full border-4 border-background md:-mt-14 md:size-28" />
          <div className="space-y-3 md:pt-4">
            <Skeleton className="h-9 w-56 md:h-11" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
        </div>
        <Skeleton className="mt-5 h-5 w-full max-w-2xl" />
        <Skeleton className="mt-2 h-5 w-2/3 max-w-xl" />
        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-28 rounded-lg" />
          <Skeleton className="h-28 rounded-lg" />
        </div>
        <div className="mt-12 flex items-end justify-between">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-10 w-44" />
        </div>
        <div className="mt-5 flex gap-2 border-b pb-5">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-10 w-28 rounded-full" />
          ))}
        </div>
        <ProductGridSkeleton count={4} className="mt-6" />
      </div>
    </LoadingRegion>
  );
}
