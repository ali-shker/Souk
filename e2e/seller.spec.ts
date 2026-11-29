import { expect, test, type Page } from "@playwright/test";

import { clickUntil, expectNoHorizontalOverflow, gotoPage, stubImages } from "./support";

// Mock data: Marigold & Brass (verified, Austin) lists 3 jewelry items + 1 accessory;
// the cheapest is the Chunky Link Bracelet ($56). Kiln & Clay Studio is unverified.
const SHOP = {
  path: "/sellers/marigold-and-brass",
  name: "Marigold & Brass",
  cheapest: "Chunky Link Bracelet",
};

const itemsRegion = (page: Page) => page.getByRole("region", { name: "Items" });
const itemCount = (page: Page) => itemsRegion(page).getByRole("status");
const productCards = (page: Page) => itemsRegion(page).getByRole("article");
const sortSelect = (page: Page) => page.getByRole("combobox", { name: "Sort by" });

test.beforeEach(async ({ page }) => {
  await stubImages(page);
});

test("loads the shop: one h1, details, policies and items with the seller on each", async ({ page }) => {
  await gotoPage(page, SHOP.path);

  await expect(page).toHaveTitle(`${SHOP.name}: shop on Souk`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(SHOP.name);
  // Scoped to <main>: while the page streams, React briefly keeps a hidden copy of it.
  await expect(page.getByRole("main").getByText("Verified seller")).toBeAttached();

  const details = page.getByRole("list", { name: "Shop details" });
  await expect(details).toContainText("Austin, TX");
  await expect(details).toContainText("seller rating");
  await expect(details).toContainText("On Souk since 2019");

  await expect(page.getByRole("heading", { name: "Shipping" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Returns" })).toBeVisible();

  await expect(itemCount(page)).toHaveText("4 items");
  await expect(productCards(page)).toHaveCount(4);
  for (const card of await productCards(page).all()) {
    await expect(card).toContainText(SHOP.name);
  }
  await expect(page.getByRole("heading", { name: "Recent reviews" })).toBeVisible();
});

test("an unverified shop shows no verified mark", async ({ page }) => {
  await gotoPage(page, "/sellers/kiln-and-clay");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kiln & Clay Studio");
  await expect(page.getByText("Verified seller")).toHaveCount(0);
});

test("category chips filter the items and update the URL", async ({ page }) => {
  await gotoPage(page, SHOP.path);
  const all = page.getByRole("link", { name: "All items, 4 items" });
  await expect(all).toHaveAttribute("aria-current", "page");

  await page.getByRole("link", { name: "Accessories, 1 item" }).click();
  await expect(page).toHaveURL(/[?&]category=accessories\b/);
  await expect(itemCount(page)).toHaveText("1 item");
  await expect(productCards(page)).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Accessories, 1 item" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.getByRole("link", { name: "All items, 4 items" })).not.toHaveAttribute(
    "aria-current",
  );
});

test("keyboard: Tab reaches the chips and Enter activates one", async ({ page }) => {
  await gotoPage(page, SHOP.path);
  await page.getByRole("link", { name: "All items, 4 items" }).focus();
  await page.keyboard.press("Tab");
  const jewelry = page.getByRole("link", { name: "Jewelry, 3 items" });
  await expect(jewelry).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/[?&]category=jewelry\b/);
  await expect(itemCount(page)).toHaveText("3 items");
});

test("keyboard: the sort select reorders items and keeps the category", async ({ page }) => {
  await gotoPage(page, `${SHOP.path}?category=jewelry`);
  const select = sortSelect(page);
  await expect(select).toHaveText(/Newest/);

  // Open with the keyboard (retried until the page has hydrated).
  const listbox = page.getByRole("listbox");
  await clickUntil(
    async () => {
      await select.focus();
      await page.keyboard.press("Enter");
    },
    () => expect(listbox).toBeVisible({ timeout: 1_000 }),
  );
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Price: low to high" })).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/[?&]sort=price-asc\b/);
  await expect(page).toHaveURL(/[?&]category=jewelry\b/);
  await expect(select).toHaveText(/Price: low to high/);
  await expect(productCards(page).first()).toContainText(SHOP.cheapest);
  await expect(itemCount(page)).toHaveText("3 items");
});

test("empty state: a category with no items offers to show everything", async ({ page }) => {
  await gotoPage(page, `${SHOP.path}?category=art`);
  await expect(itemCount(page)).toHaveText("0 items");
  // Scoped to the region: while the page streams, React briefly keeps a hidden copy of it.
  await expect(itemsRegion(page).getByText("No items in this category")).toBeVisible();
  await expect(productCards(page)).toHaveCount(0);

  await itemsRegion(page).getByRole("link", { name: "Show all items" }).click();
  await expect(page).not.toHaveURL(/category=/);
  await expect(itemCount(page)).toHaveText("4 items");
});

test("the seller link on a product page opens the shop", async ({ page }) => {
  await gotoPage(page, "/products/twisted-gold-hoops");
  await page.getByRole("link", { name: new RegExp(`^${SHOP.name}`) }).first().click();
  await expect(page).toHaveURL(new RegExp(`${SHOP.path}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(SHOP.name);
});

test("a bad slug shows the shop not-found page", async ({ page }) => {
  await gotoPage(page, "/sellers/this-shop-does-not-exist");
  await expect(
    page.getByRole("heading", { level: 1, name: "We couldn’t find that shop" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Browse the shop" })).toHaveAttribute("href", "/shop");
});

test.describe("at 375px", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("has no horizontal scroll", async ({ page }) => {
    for (const path of [SHOP.path, `${SHOP.path}?category=art`, "/sellers/kiln-and-clay"]) {
      await gotoPage(page, path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoHorizontalOverflow(page, path);
    }
  });
});
