"use client";

import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { useCart, type DetailedLine } from "@/components/cart/cart-provider";
import { VerifiedMark } from "@/components/seller/seller-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatPrice, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

export function CartSheet() {
  const { isOpen, setOpen, groups, count, subtotal, shipping, total } = useCart();
  const close = () => setOpen(false);

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md data-[side=right]:sm:max-w-md">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="font-serif text-xl">Your cart</SheetTitle>
          <SheetDescription>
            {count === 0 ? "Nothing here yet." : pluralize(count, "item")}
          </SheetDescription>
        </SheetHeader>

        {count === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-secondary">
              <ShoppingBag className="size-6 text-muted-foreground" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <p className="font-serif text-lg">Your cart is empty</p>
              <p className="text-sm text-muted-foreground">
                Find something made with care by an independent seller.
              </p>
            </div>
            <Link href="/shop" onClick={close} className={buttonVariants()}>
              Start shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5">
              {groups.map((group) => (
                <section
                  key={group.seller.id}
                  aria-labelledby={`cart-seller-${group.seller.id}`}
                  className="border-b py-4 last:border-b-0"
                >
                  <div className="mb-3 flex items-baseline justify-between gap-3">
                    <h3
                      id={`cart-seller-${group.seller.id}`}
                      className="flex items-center gap-1.5 font-sans text-sm font-semibold"
                    >
                      {group.seller.name}
                      {group.seller.verified && <VerifiedMark className="size-3.5" />}
                    </h3>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      Shipping: {group.shipping === 0 ? "Free" : formatPrice(group.shipping)}
                    </p>
                  </div>
                  <ul className="space-y-4">
                    {group.lines.map((line) => (
                      <CartLineItem key={line.key} line={line} onNavigate={close} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            <SheetFooter className="gap-3 border-t bg-card px-5 py-4">
              <dl className="space-y-1.5 text-sm tabular-nums">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd>{formatPrice(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Shipping</dt>
                  <dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
                </div>
                <div className="flex justify-between border-t pt-2 text-base font-semibold">
                  <dt>Estimated total</dt>
                  <dd>{formatPrice(total)}</dd>
                </div>
              </dl>
              <p className="text-xs text-muted-foreground">Taxes are calculated at checkout.</p>
              <Link
                href="/checkout"
                onClick={close}
                className={cn(buttonVariants({ size: "lg" }), "w-full")}
              >
                Checkout
              </Link>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function CartLineItem({ line, onNavigate }: { line: DetailedLine; onNavigate: () => void }) {
  const { setQuantity, removeLine } = useCart();
  const { product } = line;
  const options = [line.colour, line.size].filter(Boolean).join(" · ");

  return (
    <li className="flex gap-3">
      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
        <Image src={product.images[0]} alt={product.name} fill sizes="80px" className="object-cover" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/products/${product.slug}`}
            onClick={onNavigate}
            className="rounded-sm text-sm leading-snug font-medium underline-offset-4 hover:underline"
          >
            {product.name}
          </Link>
          <p className="shrink-0 text-sm font-semibold tabular-nums">{formatPrice(line.lineTotal)}</p>
        </div>
        <p className="text-xs text-muted-foreground">{options}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <div
            role="group"
            aria-label={`Quantity for ${product.name}`}
            className="flex items-center rounded-md border border-input"
          >
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Decrease quantity"
              disabled={line.quantity <= 1}
              onClick={() => setQuantity(line.key, line.quantity - 1)}
            >
              <Minus aria-hidden="true" />
            </Button>
            <span className="w-8 text-center text-sm tabular-nums">
              <span className="sr-only">Quantity </span>
              {line.quantity}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Increase quantity"
              disabled={line.quantity >= line.stock}
              onClick={() => setQuantity(line.key, line.quantity + 1)}
            >
              <Plus aria-hidden="true" />
            </Button>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={() => removeLine(line.key)}
          >
            <Trash2 aria-hidden="true" />
            Remove<span className="sr-only"> {product.name}</span>
          </Button>
        </div>
        {line.quantity >= line.stock && (
          <p className="text-xs text-muted-foreground">Only {line.stock} available</p>
        )}
      </div>
    </li>
  );
}
