import { MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { VerifiedMark } from "@/components/seller/seller-badge";
import { formatCount } from "@/lib/format";
import type { Seller } from "@/lib/catalog-types";

export function SellerCard({ seller }: { seller: Seller }) {
  return (
    <article className="relative flex h-full flex-col items-center gap-3 rounded-lg border bg-card p-5 text-center transition-shadow hover:shadow-md has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
      <Image
        src={seller.avatar}
        alt={`Portrait of the maker behind ${seller.name}`}
        width={64}
        height={64}
        className="size-16 rounded-full object-cover"
      />
      <div className="space-y-1">
        <h3 className="flex items-center justify-center gap-1.5 text-lg leading-tight font-medium">
          <Link
            href={`/sellers/${seller.slug}`}
            className="outline-none after:absolute after:inset-0 after:rounded-lg"
          >
            {seller.name}
          </Link>
          {seller.verified && <VerifiedMark />}
        </h3>
        <p className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
          <MapPin className="size-3.5" aria-hidden="true" />
          {seller.city}
        </p>
      </div>
      <p className="mt-auto flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
        <Star className="size-3.5 fill-current text-star" aria-hidden="true" />
        <span className="sr-only">Rated</span>
        <span className="font-medium text-foreground">{seller.rating.toFixed(1)}</span>
        <span aria-hidden="true">·</span>
        <span>{formatCount(seller.salesCount)} sales</span>
      </p>
    </article>
  );
}
