import { LoadingRegion, ProductGridSkeleton } from "@/components/product/product-card-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function HomeLoading() {
  return (
    <LoadingRegion label="Loading Souk">
      <div className="border-b">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 md:px-6 md:py-14 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-20">
          <div className="space-y-4">
            <Skeleton className="h-12 w-full md:h-16" />
            <Skeleton className="h-12 w-3/4 md:h-16" />
            <Skeleton className="h-5 w-5/6" />
            <Skeleton className="h-12 w-48" />
          </div>
          <Skeleton className="aspect-[4/3] w-full rounded-xl lg:aspect-[5/4]" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8 lg:py-20">
        <Skeleton className="mb-8 h-8 w-56" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-6">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="aspect-square w-full rounded-lg" />
          ))}
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-12 md:px-6 lg:px-8">
        <Skeleton className="mb-8 h-8 w-48" />
        <ProductGridSkeleton count={8} />
      </div>
    </LoadingRegion>
  );
}
