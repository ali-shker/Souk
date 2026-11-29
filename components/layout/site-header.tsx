import { Wordmark } from "@/components/brand/wordmark";
import { CartButton } from "@/components/cart/cart-button";
import { MegaMenu } from "@/components/layout/mega-menu";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SearchField } from "@/components/layout/search-field";
import { WishlistLink } from "@/components/wishlist/wishlist-link";
import { getNavCategories } from "@/lib/nav";

export async function SiteHeader() {
  const categories = await getNavCategories();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 md:gap-6 md:px-6 lg:px-8">
        <MobileNav categories={categories} />
        <Wordmark />
        <SearchField id="search-desktop" className="mx-auto hidden max-w-xl md:block" />
        <div className="ml-auto flex items-center md:ml-0">
          <WishlistLink />
          <CartButton />
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <SearchField id="search-mobile" />
      </div>
      <div className="hidden border-t lg:block">
        <div className="mx-auto flex h-12 max-w-7xl items-center px-8">
          <MegaMenu categories={categories} />
        </div>
      </div>
    </header>
  );
}
