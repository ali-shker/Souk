import Link from "next/link";

import { NewsletterForm } from "@/components/layout/newsletter-form";
import { getCategories } from "@/lib/products";

export async function SiteFooter() {
  const categories = await getCategories();

  return (
    <footer className="mt-auto border-t bg-secondary/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-2 md:px-6 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8 lg:py-16">
        <div className="max-w-md space-y-4">
          <p className="font-serif text-3xl font-semibold tracking-[-0.02em]">Souk</p>
          <p className="text-sm text-muted-foreground">
            A marketplace for independent makers, small studios and boutiques. Get new arrivals and
            seller stories once a month.
          </p>
          <NewsletterForm />
        </div>

        <nav aria-labelledby="footer-shop">
          <h2 id="footer-shop" className="mb-3 font-sans text-sm font-semibold">
            Shop
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/shop" className="rounded-sm text-muted-foreground hover:text-foreground">
                All products
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/shop/${c.slug}`}
                  className="rounded-sm text-muted-foreground hover:text-foreground"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-3 font-sans text-sm font-semibold">Sell</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Open a shop, set your own prices and reach buyers who care how things are made.
          </p>
          <Link
            href="/sell"
            className="inline-flex h-10 items-center rounded-md border border-input px-4 text-sm font-medium hover:bg-muted"
          >
            Sell on Souk
          </Link>
        </div>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:justify-between md:px-6 lg:px-8">
          <p>© 2026 Souk. All prices in USD.</p>
          <p>Made by independent sellers.</p>
        </div>
      </div>
    </footer>
  );
}
