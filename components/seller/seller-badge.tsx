import { BadgeCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import type { Seller } from "@/lib/catalog-types";
import { cn } from "@/lib/utils";

export function VerifiedMark({ className }: { className?: string }) {
  return (
    <>
      <BadgeCheck className={cn("size-4 shrink-0 text-primary", className)} aria-hidden="true" />
      <span className="sr-only">Verified seller</span>
    </>
  );
}

type SellerBadgeProps = {
  seller: Seller;
  /** Render the name as a link to the seller's shop page. */
  link?: boolean;
  className?: string;
};

/** Inline pill: avatar, name and verified mark. */
export function SellerBadge({ seller, link = false, className }: SellerBadgeProps) {
  const content = (
    <>
      <Image
        src={seller.avatar}
        alt=""
        width={24}
        height={24}
        className="size-6 rounded-full object-cover"
      />
      <span className="font-medium">{seller.name}</span>
      {seller.verified && <VerifiedMark />}
    </>
  );

  const classes = cn("inline-flex items-center gap-2 text-sm", className);

  return link ? (
    <Link
      href={`/sellers/${seller.slug}`}
      className={cn(classes, "rounded-sm underline-offset-4 hover:underline")}
    >
      {content}
    </Link>
  ) : (
    <span className={classes}>{content}</span>
  );
}
