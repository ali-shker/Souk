import Link from "next/link";

import { Stars } from "@/components/product/star-rating";
import { formatDate } from "@/lib/format";
import type { SellerReview } from "@/lib/products";

export function SellerReviews({ reviews }: { reviews: SellerReview[] }) {
  if (reviews.length === 0) return null;

  return (
    <section aria-labelledby="seller-reviews-heading" className="border-t py-12 lg:py-16">
      <h2 id="seller-reviews-heading" className="mb-6 text-2xl font-medium md:mb-8 md:text-[2rem]">
        Recent reviews
      </h2>
      <ul className="grid gap-4 md:grid-cols-2">
        {reviews.map((review) => (
          <li key={review.id}>
            <article
              aria-label={`Review by ${review.author}`}
              className="flex h-full flex-col gap-2 rounded-lg border bg-card p-5"
            >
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
              <p className="mt-auto pt-1 text-sm">
                <span className="text-muted-foreground">Purchased: </span>
                <Link
                  href={`/products/${review.product.slug}`}
                  className="rounded-sm font-medium underline-offset-4 hover:underline"
                >
                  {review.product.name}
                </Link>
              </p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
