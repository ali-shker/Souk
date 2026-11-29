import type { Metadata } from "next";

import { CatalogView } from "@/components/catalog/catalog-view";

export const metadata: Metadata = {
  title: "Shop all",
  description: "Browse every product from every independent seller on Souk.",
};

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  return <CatalogView searchParams={await searchParams} />;
}
