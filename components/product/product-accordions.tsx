import Link from "next/link";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { formatCount, formatPrice } from "@/lib/format";
import type { Product, Seller } from "@/lib/catalog-types";

const trigger = "py-4 text-base hover:no-underline";

export function ProductAccordions({ product, seller }: { product: Product; seller: Seller }) {
  const detailRows: [string, string | undefined][] = [
    ["Material", product.details.material],
    ["Care", product.details.care],
    ["Dimensions", product.details.dimensions],
    ["Fit", product.details.fit],
  ];

  return (
    <Accordion multiple defaultValue={["details"]} className="border-t">
      <AccordionItem value="details" className="border-b">
        <AccordionTrigger className={trigger}>Details</AccordionTrigger>
        <AccordionContent className="space-y-4 pb-5 text-muted-foreground">
          <p>{product.description}</p>
          <dl className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
            {detailRows
              .filter((row): row is [string, string] => Boolean(row[1]))
              .map(([term, value]) => (
                <div key={term} className="contents">
                  <dt className="font-medium text-foreground">{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="shipping" className="border-b">
        <AccordionTrigger className={trigger}>Shipping</AccordionTrigger>
        <AccordionContent className="space-y-2 pb-5 text-muted-foreground">
          <p>
            Ships from {product.shipsFrom}. {product.processingTime}, then 2–5 business days in
            transit within the US.
          </p>
          <p>
            {product.freeShipping
              ? "Free shipping on this item."
              : `${seller.name} charges ${formatPrice(seller.shippingPrice)} per order, however many items you buy from them.`}
          </p>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="returns" className="border-b">
        <AccordionTrigger className={trigger}>Returns</AccordionTrigger>
        <AccordionContent className="pb-5 text-muted-foreground">
          <p>{seller.returnPolicy}</p>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="seller" className="border-b">
        <AccordionTrigger className={trigger}>About the seller</AccordionTrigger>
        <AccordionContent className="space-y-3 pb-5 text-muted-foreground">
          <p>{seller.bio}</p>
          <p className="text-sm">
            {seller.city} · {seller.rating.toFixed(1)} rating · {formatCount(seller.salesCount)}{" "}
            sales
          </p>
          <p>
            <Link href={`/sellers/${seller.slug}`} className="font-medium text-primary">
              Visit {seller.name}
            </Link>
          </p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
