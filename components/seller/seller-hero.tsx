import { CalendarDays, MapPin, ShoppingBag, Star } from "lucide-react";
import Image from "next/image";

import { VerifiedMark } from "@/components/seller/seller-badge";
import { formatCount } from "@/lib/format";
import type { Seller } from "@/lib/catalog-types";

export function SellerHero({ seller }: { seller: Seller }) {
  return (
    <section aria-labelledby="seller-name">
      <div className="relative aspect-[3/1] overflow-hidden rounded-xl bg-muted md:aspect-[4/1]">
        {seller.banner && (
          <Image
            src={seller.banner}
            alt=""
            fill
            preload
            loading="eager"
            sizes="(min-width: 1280px) 1216px, 100vw"
            className="object-cover"
          />
        )}
      </div>

      <div className="flex flex-col gap-3 px-1 md:flex-row md:items-start md:gap-6 md:px-6">
        <Image
          src={seller.avatar}
          alt={`Portrait of the maker behind ${seller.name}`}
          width={112}
          height={112}
          loading="eager"
          className="relative -mt-12 size-24 shrink-0 rounded-full border-4 border-background object-cover md:-mt-14 md:size-28"
        />
        <div className="min-w-0 space-y-2 md:pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <h1 id="seller-name" className="text-[2rem] leading-tight font-medium md:text-[2.5rem]">
              {seller.name}
            </h1>
            {seller.verified && (
              <span className="flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                <VerifiedMark className="size-4 text-accent-foreground" />
                <span aria-hidden="true">Verified</span>
              </span>
            )}
          </div>
          <ul
            aria-label="Shop details"
            className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground"
          >
            <li className="flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden="true" />
              {seller.city}
            </li>
            <li className="flex items-center gap-1.5 tabular-nums">
              <Star className="size-4 fill-current text-star" aria-hidden="true" />
              <span>
                <span className="font-medium text-foreground">{seller.rating.toFixed(1)}</span> out
                of 5 seller rating
              </span>
            </li>
            <li className="flex items-center gap-1.5 tabular-nums">
              <ShoppingBag className="size-4" aria-hidden="true" />
              {formatCount(seller.salesCount)} sales
            </li>
            <li className="flex items-center gap-1.5">
              <CalendarDays className="size-4" aria-hidden="true" />
              On Souk since {seller.joinedYear}
            </li>
          </ul>
        </div>
      </div>

      <p className="mt-5 max-w-3xl px-1 text-base text-muted-foreground md:px-6 md:text-lg">
        {seller.bio}
      </p>
    </section>
  );
}
