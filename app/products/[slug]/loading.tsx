import { LoadingRegion } from "@/components/product/product-card-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductLoading() {
  return (
    <LoadingRegion label="Loading product">
      <div className="mx-auto max-w-7xl px-4 pt-6 pb-16 md:px-6 lg:px-8">
        <Skeleton className="h-4 w-56" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_28rem] xl:gap-16">
          <div>
            <Skeleton className="aspect-[4/5] w-full rounded-lg" />
            <div className="mt-3 grid grid-cols-4 gap-2 md:gap-3">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="aspect-square w-full rounded-md" />
              ))}
            </div>
          </div>
          <div className="space-y-5">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-4 w-36" />
            <div className="flex gap-2 pt-2">
              <Skeleton className="h-11 w-24" />
              <Skeleton className="h-11 w-24" />
            </div>
            <div className="flex gap-2">
              {Array.from({ length: 5 }, (_, i) => (
                <Skeleton key={i} className="h-11 w-14" />
              ))}
            </div>
            <Skeleton className="h-11 w-36" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <div className="space-y-3 pt-4">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </LoadingRegion>
  );
}
