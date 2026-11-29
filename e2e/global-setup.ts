import { chromium, expect, type FullConfig } from "@playwright/test";

/**
 * The dev server compiles each route and its client JS on first request, which
 * can take well over 20s on a cold cache. Load the routes under test once and
 * prove they hydrate, so the timed tests never wait on a cold compile.
 */
export default async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0]?.use.baseURL ?? "http://localhost:3000";
  const productPaths = ["/products/cropped-rust-bomber", "/products/twisted-gold-hoops"];

  const browser = await chromium.launch();
  const page = await browser.newPage();
  // Skip remote images (see product.spec.ts); only the code needs compiling.
  await page.route(/\/_next\/image\?/, (route) => route.abort());

  try {
    for (const path of productPaths) {
      await page.goto(new URL(path, baseURL).toString(), {
        timeout: 180_000,
        waitUntil: "domcontentloaded",
      });
      // SSR markup is visible before hydration, so prove the client JS runs:
      // a thumbnail click must change the main image.
      const main = page.getByRole("button", { name: /^Open full-screen view of image \d of 4$/ });
      await expect(async () => {
        await page.getByRole("button", { name: "Show image 2 of 4" }).click({ timeout: 2_000 });
        await expect(main).toHaveAccessibleName("Open full-screen view of image 2 of 4", {
          timeout: 1_000,
        });
      }).toPass({ timeout: 180_000 });
    }
    // Other routes under test (not-found pages have their own chunks).
    for (const path of [
      "/products/this-product-does-not-exist",
      "/sellers/marigold-and-brass",
      "/sellers/this-shop-does-not-exist",
    ]) {
      await page.goto(new URL(path, baseURL).toString(), { timeout: 180_000 }).catch(() => {});
    }
  } finally {
    await browser.close();
  }
}
