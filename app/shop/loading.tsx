import { LoadingRegion, ProductGridSkeleton } from "@/components/product/product-card-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function CatalogLoading() {
  return (
    <LoadingRegion label="Loading products">
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8 lg:px-8">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-5 h-10 w-64 md:h-12" />
        <Skeleton className="mt-3 h-5 w-full max-w-md" />
        <div className="mt-6 flex items-center justify-between border-b pb-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-44" />
        </div>
        <div className="mt-6 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
          <div className="hidden space-y-6 lg:block">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-36" />
              </div>
            ))}
          </div>
          <ProductGridSkeleton count={6} className="lg:grid-cols-3 xl:grid-cols-3" />
        </div>
      </div>
    </LoadingRegion>
  );
}
