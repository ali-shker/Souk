"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { NavCategory } from "@/lib/nav";

export function MobileNav({ categories }: { categories: NavCategory[] }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={<Button variant="ghost" size="icon-lg" className="-ml-2 lg:hidden" />}
        aria-label="Open menu"
      >
        <Menu aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="left" className="w-[85vw] max-w-sm gap-0 overflow-y-auto">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="font-serif text-2xl font-semibold">Souk</SheetTitle>
          <SheetDescription>Browse by category</SheetDescription>
        </SheetHeader>
        <nav aria-label="Categories" className="px-5 py-2">
          <Link
            href="/shop"
            onClick={close}
            className="flex min-h-12 items-center rounded-sm border-b text-base font-medium"
          >
            Shop all
          </Link>
          <Accordion>
            {categories.map((category) => (
              <AccordionItem key={category.slug} value={category.slug} className="border-b">
                <AccordionTrigger className="min-h-12 items-center py-3 text-base hover:no-underline">
                  {category.name}
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-1 pb-2 pl-3">
                    <li>
                      <Link
                        href={`/shop/${category.slug}`}
                        onClick={close}
                        className="flex min-h-11 items-center rounded-sm font-medium text-primary no-underline!"
                      >
                        All {category.name.toLowerCase()}
                      </Link>
                    </li>
                    {category.sellers.map((seller) => (
                      <li key={seller.id}>
                        <Link
                          href={`/shop/${category.slug}?seller=${seller.id}`}
                          onClick={close}
                          className="flex min-h-11 items-center rounded-sm text-muted-foreground no-underline! hover:text-foreground"
                        >
                          {seller.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
