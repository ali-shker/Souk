import { expect, test, type Page } from "@playwright/test";

// Mock data: the bomber has sizes XS/S/M/L/XL with M sold out (Saddle & Stone);
// the hoops have no sizes (Marigold & Brass).
const SIZED = { path: "/products/cropped-rust-bomber", name: "Cropped Rust Bomber Jacket", seller: "Saddle & Stone", price: "$168" };
const UNSIZED = { path: "/products/twisted-gold-hoops", name: "Twisted Gold Hoop Earrings", seller: "Marigold & Brass", price: "$64" };

// includeHidden: the header is aria-hidden behind the modal cart drawer while it is open.
const cartButton = (page: Page) =>
  page.getByRole("button", { name: /^Cart, \d+ items?$/, includeHidden: true });
const drawer = (page: Page) => page.getByRole("dialog", { name: "Your cart" });
// The mobile sticky bar repeats the button; the first match is the main one.
const addButton = (page: Page, name: string | RegExp = "Add to cart") =>
  page.getByRole("button", { name, exact: typeof name === "string" }).first();

async function gotoPage(page: Page, path: string) {
  await page.goto(path, { waitUntil: "domcontentloaded" });
}

/** Clicks until React has hydrated and the click takes effect. */
async function clickUntil(page: Page, action: () => Promise<void>, assertion: () => Promise<void>) {
  await expect(async () => {
    await action();
    await assertion();
  }).toPass({ timeout: 30_000, intervals: [250, 500, 1000] });
}

async function pickSize(page: Page, label: string) {
  const radio = page.getByRole("radio", { name: label, exact: true });
  await clickUntil(
    page,
    () => radio.click({ timeout: 2_000 }),
    () => expect(radio).toBeChecked({ timeout: 1_000 }),
  );
}

async function addToCart(page: Page, expectedCount: number) {
  const label = `Cart, ${expectedCount} ${expectedCount === 1 ? "item" : "items"}`;
  await clickUntil(
    page,
    () => addButton(page).click({ timeout: 2_000 }),
    // The drawer opens as a modal, which aria-hides the header, so its accessible
    // name is empty while open. Check the count it exposes via aria-label instead.
    () => expect(cartButton(page)).toHaveAttribute("aria-label", label, { timeout: 1_000 }),
  );
}

// 1×1 transparent PNG. Product photos come from Unsplash through the dev image
// optimizer; on a slow connection those requests time out (504 after 7s) and hold
// all of Chrome's per-host connections, delaying the JS bundles and hydration.
// No assertion here depends on image pixels, so serve a local placeholder.
const PLACEHOLDER_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

test.beforeEach(async ({ page }) => {
  await page.route(/\/_next\/image\?/, (route) =>
    route.fulfill({ status: 200, contentType: "image/png", body: PLACEHOLDER_PNG }),
  );

  // Every test starts with an empty cart.
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("souk-test-init")) {
      localStorage.removeItem("souk:cart:v1");
      sessionStorage.setItem("souk-test-init", "1");
    }
  });
});

test("loads with one h1, the seller and the price", async ({ page }) => {
  await gotoPage(page, SIZED.path);

  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(SIZED.name);
  await expect(page.getByRole("link", { name: new RegExp(`^${SIZED.seller}`) }).first()).toBeVisible();
  await expect(page.getByText(SIZED.price, { exact: true }).first()).toBeVisible();
  await expect(page).toHaveTitle(new RegExp(SIZED.name));
});

test("gallery: thumbnails and arrow keys change the image; zoom opens and closes with Esc", async ({ page }) => {
  await gotoPage(page, SIZED.path);
  const main = page.getByRole("button", { name: /^Open full-screen view of image \d of 4$/ });
  await expect(main).toHaveAccessibleName("Open full-screen view of image 1 of 4");

  // Thumbnails
  await clickUntil(
    page,
    () => page.getByRole("button", { name: "Show image 3 of 4" }).click(),
    () => expect(main).toHaveAccessibleName("Open full-screen view of image 3 of 4", { timeout: 1_000 }),
  );
  await expect(page.getByRole("img", { name: `${SIZED.name}, image 3 of 4` })).toBeVisible();

  // Arrow keys (wraps around)
  await main.focus();
  await page.keyboard.press("ArrowRight");
  await expect(main).toHaveAccessibleName("Open full-screen view of image 4 of 4");
  await page.keyboard.press("ArrowRight");
  await expect(main).toHaveAccessibleName("Open full-screen view of image 1 of 4");
  await page.keyboard.press("ArrowLeft");
  await expect(main).toHaveAccessibleName("Open full-screen view of image 4 of 4");

  // Zoom dialog
  await page.keyboard.press("Enter");
  const zoom = page.getByRole("dialog", { name: `${SIZED.name}, image 4 of 4` });
  await expect(zoom).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("dialog", { name: `${SIZED.name}, image 1 of 4` })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(main).toBeFocused();
});

test("Add to cart is disabled until a size is picked; sold-out sizes are disabled", async ({ page }) => {
  await gotoPage(page, SIZED.path);

  await expect(addButton(page, "Select a size")).toBeDisabled();
  await expect(
    page.getByRole("main").getByText("Select a size to add this to your cart."),
  ).toBeVisible();
  await expect(page.getByRole("radio", { name: "M, sold out" })).toBeDisabled();

  await pickSize(page, "S");
  await expect(addButton(page)).toBeEnabled();
});

test("a product without sizes adds directly", async ({ page }) => {
  await gotoPage(page, UNSIZED.path);
  await expect(page.getByRole("radiogroup", { name: /^Size/ })).toHaveCount(0);
  await expect(addButton(page)).toBeEnabled();

  await addToCart(page, 1);
  await expect(drawer(page)).toBeVisible();
  await expect(drawer(page).getByRole("link", { name: UNSIZED.name })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toBeHidden();
  await expect(cartButton(page)).toHaveAccessibleName("Cart, 1 item");
});

test("adding opens the drawer, updates the count and groups items by seller", async ({ page }) => {
  await gotoPage(page, SIZED.path);
  await expect(cartButton(page)).toHaveAccessibleName("Cart, 0 items");

  await pickSize(page, "S");
  await addToCart(page, 1);
  await expect(drawer(page)).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: `Added ${SIZED.name}` })).toBeAttached();
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toBeHidden();
  await expect(cartButton(page)).toHaveAccessibleName("Cart, 1 item");

  await gotoPage(page, UNSIZED.path);
  await addToCart(page, 2);

  const cart = drawer(page);
  await expect(cart).toBeVisible();
  const sizedGroup = cart.getByRole("region", { name: new RegExp(`^${SIZED.seller}`) });
  const unsizedGroup = cart.getByRole("region", { name: new RegExp(`^${UNSIZED.seller}`) });
  await expect(sizedGroup.getByRole("link", { name: SIZED.name })).toBeVisible();
  await expect(unsizedGroup.getByRole("link", { name: UNSIZED.name })).toBeVisible();
  await expect(sizedGroup.getByText(/Shipping:/)).toBeVisible();
  await expect(cart.getByText("Estimated total")).toBeVisible();
  await expect(cart.getByRole("link", { name: "Checkout" })).toHaveAttribute("href", "/checkout");

  await page.keyboard.press("Escape");
  await expect(drawer(page)).toBeHidden();
  await expect(cartButton(page)).toHaveAccessibleName("Cart, 2 items");
});

test("the cart survives a reload", async ({ page }) => {
  await gotoPage(page, UNSIZED.path);
  await addToCart(page, 1);

  await page.reload();
  await expect(cartButton(page)).toHaveAccessibleName("Cart, 1 item");

  await cartButton(page).click();
  await expect(drawer(page).getByRole("link", { name: UNSIZED.name })).toBeVisible();
});

test("a bad slug shows the not-found page", async ({ page }) => {
  await gotoPage(page, "/products/this-product-does-not-exist");
  await expect(
    page.getByRole("heading", { level: 1, name: "We couldn’t find that product" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to the shop" })).toHaveAttribute("href", "/shop");
});

test("has no horizontal scroll", async ({ page }) => {
  for (const path of [SIZED.path, UNSIZED.path]) {
    await gotoPage(page, path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0);
  }
});
