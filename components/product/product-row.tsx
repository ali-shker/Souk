import { SectionHeading } from "@/components/home/section-heading";
import { ProductGrid } from "@/components/product/product-card";
import type { Product } from "@/lib/catalog-types";

type ProductRowProps = {
  id: string;
  title: string;
  products: Product[];
  action?: { href: string; label: string };
};

export function ProductRow({ id, title, products, action }: ProductRowProps) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby={id} className="border-t py-12 lg:py-16">
      <SectionHeading id={id} title={title} action={action} />
      <ProductGrid products={products} className="md:grid-cols-4 xl:grid-cols-4" />
    </section>
  );
}
