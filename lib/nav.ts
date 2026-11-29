import { getCategories } from "@/lib/products";

export type NavCategory = {
  slug: string;
  name: string;
  description: string;
};

/** Serializable navigation data for the header menus: one query on the categories table. */
export async function getNavCategories(): Promise<NavCategory[]> {
  const categories = await getCategories();
  return categories.map(({ slug, name, description }) => ({ slug, name, description }));
}
