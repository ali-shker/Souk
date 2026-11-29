import { categories, products, sellers } from "@/lib/mock-data";

export type NavCategory = {
  slug: string;
  name: string;
  description: string;
  sellers: { id: string; name: string }[];
  featured?: { slug: string; name: string; image: string; sellerName: string };
};

/** Serializable navigation data for the header menus. */
export function getNavCategories(): NavCategory[] {
  return categories.map((category) => {
    const inCategory = products.filter((p) => p.category === category.slug);
    const sellerIds = [...new Set(inCategory.map((p) => p.sellerId))];
    const top = [...inCategory].sort((a, b) => b.rating - a.rating)[0];
    const topSeller = top && sellers.find((s) => s.id === top.sellerId);
    return {
      slug: category.slug,
      name: category.name,
      description: category.description,
      sellers: sellerIds.flatMap((id) => {
        const seller = sellers.find((s) => s.id === id);
        return seller ? [{ id: seller.id, name: seller.name }] : [];
      }),
      featured:
        top && topSeller
          ? { slug: top.slug, name: top.name, image: top.images[0], sellerName: topSeller.name }
          : undefined,
    };
  });
}
