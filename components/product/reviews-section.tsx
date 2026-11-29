import { Stars } from "@/components/product/star-rating";
import { formatCount, formatDate } from "@/lib/format";
import type { Product, Review } from "@/lib/catalog-types";
import type { RatingSummary } from "@/lib/products";

type ReviewsSectionProps = {
  product: Product;
  reviews: Review[];
  summary: RatingSummary;
};

export function ReviewsSection({ product, reviews, summary }: ReviewsSectionProps) {
  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="scroll-mt-28 border-t py-12 lg:scroll-mt-36 lg:py-16"
    >
      <h2 id="reviews-heading" className="mb-8 text-2xl font-medium md:text-[2rem]">
        Reviews
      </h2>
      <div className="grid gap-10 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16">
        <div className="space-y-5">
          <div className="flex items-end gap-3">
            <p className="font-serif text-5xl leading-none font-medium tabular-nums">
              {summary.average.toFixed(1)}
              <span className="sr-only"> out of 5</span>
            </p>
            <div className="space-y-1 pb-1">
              <Stars rating={summary.average} size="md" />
              <p className="text-sm text-muted-foreground">
                Based on {formatCount(summary.total)} reviews
              </p>
            </div>
          </div>

          <ul className="space-y-2" aria-label="Rating breakdown">
            {summary.breakdown.map(({ stars, count }) => {
              const pct = summary.total ? Math.round((count / summary.total) * 100) : 0;
              return (
                <li key={stars} className="grid grid-cols-[3.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 text-sm">
                  <span className="text-muted-foreground">
                    {stars} star{stars === 1 ? "" : "s"}
                  </span>
                  <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-muted">
                    <span className="block h-full rounded-full bg-star" style={{ width: `${pct}%` }} />
                  </span>
                  <span className="text-right text-muted-foreground tabular-nums">
                    <span className="sr-only">: {formatCount(count)} reviews, </span>
                    {pct}%
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <ul className="divide-y">
            {reviews.map((review) => (
              <li key={review.id} className="py-5 first:pt-0">
                <article aria-label={`Review by ${review.author}`} className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">{review.author}</p>
                    <time dateTime={review.date} className="text-sm text-muted-foreground">
                      {formatDate(review.date)}
                    </time>
                  </div>
                  <p className="flex items-center gap-2">
                    <Stars rating={review.rating} />
                    <span className="sr-only">Rated {review.rating} out of 5</span>
                  </p>
                  <p className="text-muted-foreground">{review.text}</p>
                </article>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            Showing {reviews.length} of {formatCount(product.reviewCount)} reviews from verified
            purchases.
          </p>
        </div>
      </div>
    </section>
  );
}
