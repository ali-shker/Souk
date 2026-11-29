"use client";

import { Radio } from "@base-ui/react/radio";
import { Minus, Plus } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { useCart } from "@/components/cart/cart-provider";
import { Price } from "@/components/product/price";
import { Button } from "@/components/ui/button";
import { RadioGroup } from "@/components/ui/radio-group";
import { toCartProduct } from "@/lib/cart-product";
import type { Product, Seller } from "@/lib/catalog-types";
import { getStock, isSoldOut } from "@/lib/stock";
import { cn } from "@/lib/utils";

const chip =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-input bg-card px-3.5 text-sm font-medium outline-none transition-colors hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-checked:border-foreground data-checked:bg-foreground data-checked:text-background";

type PurchaseFormProps = {
  product: Product;
  seller: Pick<Seller, "id" | "name" | "shippingPrice" | "verified">;
};

export function PurchaseForm({ product, seller }: PurchaseFormProps) {
  const { addItem, quantityInCart } = useCart();
  const uid = useId();
  const [colour, setColour] = useState(product.colours[0]?.name ?? "");
  const [size, setSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  const mainButtonRef = useRef<HTMLButtonElement>(null);
  const [mainButtonVisible, setMainButtonVisible] = useState(true);

  // Show the mobile sticky bar only when the main "Add to cart" button is off screen.
  useEffect(() => {
    const el = mainButtonRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setMainButtonVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const needsSize = Boolean(product.sizes);
  const soldOut = isSoldOut(product);
  const stock = needsSize ? (size ? getStock(product, size) : 0) : getStock(product);
  const inCart = quantityInCart(product.id, colour, size);
  const available = Math.max(0, stock - inCart);
  const maxQty = Math.max(1, available);
  const qty = Math.min(quantity, maxQty);
  const canAdd = !soldOut && (!needsSize || size !== null) && available > 0;

  let message = "";
  if (soldOut) message = "This item is sold out.";
  else if (needsSize && !size) message = "Select a size to add this to your cart.";
  else if (available === 0) message = `All ${stock} available are already in your cart.`;
  else if (stock <= 3) message = `Only ${stock} left${inCart ? `, ${inCart} already in your cart` : ""}.`;

  const helpId = `${uid}-help`;
  const colourLabelId = `${uid}-colour`;
  const sizeLabelId = `${uid}-size`;
  const qtyLabelId = `${uid}-qty`;

  const add = () => {
    if (!canAdd) return;
    addItem({ product: toCartProduct(product, seller), colour, size, quantity: qty });
    setQuantity(1);
  };

  const buttonLabel = soldOut ? "Sold out" : needsSize && !size ? "Select a size" : "Add to cart";

  return (
    <div className="space-y-6">
      {product.colours.length > 0 && (
        <div className="space-y-3">
          <p id={colourLabelId} className="text-sm font-medium">
            Colour: <span className="font-normal text-muted-foreground">{colour}</span>
          </p>
          <RadioGroup
            aria-labelledby={colourLabelId}
            value={colour}
            onValueChange={(value) => setColour(String(value))}
            className="flex flex-wrap gap-2"
          >
            {product.colours.map((c) => (
              <Radio.Root key={c.name} value={c.name} className={chip}>
                <span
                  aria-hidden="true"
                  className="size-4 rounded-full border border-black/15"
                  style={{ backgroundColor: c.hex }}
                />
                {c.name}
              </Radio.Root>
            ))}
          </RadioGroup>
        </div>
      )}

      {product.sizes && (
        <div className="space-y-3">
          <p id={sizeLabelId} className="text-sm font-medium">
            Size:{" "}
            <span className="font-normal text-muted-foreground">{size ?? "Choose a size"}</span>
          </p>
          <RadioGroup
            aria-labelledby={sizeLabelId}
            aria-describedby={helpId}
            value={size ?? ""}
            onValueChange={(value) => {
              setSize(String(value));
              setQuantity(1);
            }}
            className="flex flex-wrap gap-2"
          >
            {product.sizes.map((s) => {
              const out = s.stock === 0;
              return (
                <Radio.Root
                  key={s.label}
                  value={s.label}
                  disabled={out}
                  // An explicit name: an sr-only span here would be read as "M , sold out".
                  aria-label={out ? `${s.label}, sold out` : undefined}
                  className={cn(
                    chip,
                    "min-w-14",
                    "data-disabled:cursor-not-allowed data-disabled:border-dashed data-disabled:bg-muted data-disabled:text-muted-foreground data-disabled:line-through data-disabled:hover:border-input",
                  )}
                >
                  {s.label}
                </Radio.Root>
              );
            })}
          </RadioGroup>
        </div>
      )}

      <div className="space-y-3">
        <p id={qtyLabelId} className="text-sm font-medium">
          Quantity
        </p>
        <div
          role="group"
          aria-labelledby={qtyLabelId}
          className="inline-flex items-center rounded-md border border-input bg-card"
        >
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            aria-label="Decrease quantity"
            disabled={qty <= 1 || !canAdd}
            onClick={() => setQuantity(Math.max(1, qty - 1))}
          >
            <Minus aria-hidden="true" />
          </Button>
          <output aria-live="polite" className="w-10 text-center text-base tabular-nums">
            {qty}
          </output>
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            aria-label="Increase quantity"
            disabled={qty >= maxQty || !canAdd}
            onClick={() => setQuantity(Math.min(maxQty, qty + 1))}
          >
            <Plus aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <Button
          ref={mainButtonRef}
          type="button"
          size="lg"
          className="w-full"
          disabled={!canAdd}
          aria-describedby={message ? helpId : undefined}
          onClick={add}
        >
          {buttonLabel}
        </Button>
        <p id={helpId} className="min-h-5 text-sm text-muted-foreground" aria-live="polite">
          {message}
        </p>
      </div>

      {/* Mobile sticky bar */}
      <div
        inert={mainButtonVisible}
        className={cn(
          "fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 px-4 py-3 backdrop-blur transition-transform duration-200 lg:hidden",
          "pb-[max(0.75rem,env(safe-area-inset-bottom))] motion-reduce:transition-none",
          mainButtonVisible ? "translate-y-full" : "translate-y-0",
        )}
      >
        <div className="mx-auto flex max-w-xl items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted-foreground">{product.name}</p>
            <Price price={product.price} compareAtPrice={product.compareAtPrice} className="text-base" />
          </div>
          <Button type="button" size="lg" disabled={!canAdd} onClick={add} className="shrink-0">
            {buttonLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
