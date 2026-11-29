import { expect, type Page } from "@playwright/test";

// 1×1 transparent PNG. Product photos come from Unsplash through the dev image
// optimizer; on a slow connection those requests time out and hold all of Chrome's
// per-host connections, delaying the JS bundles and hydration. No assertion depends
// on image pixels, so tests serve a local placeholder instead.
const PLACEHOLDER_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

export async function stubImages(page: Page) {
  await page.route(/\/_next\/image\?/, (route) =>
    route.fulfill({ status: 200, contentType: "image/png", body: PLACEHOLDER_PNG }),
  );
}

/** Navigate without waiting for every image; hydration is awaited by clickUntil. */
export async function gotoPage(page: Page, path: string) {
  await page.goto(path, { waitUntil: "domcontentloaded" });
}

/** Repeats an interaction until React has hydrated and it takes effect. */
export async function clickUntil(action: () => Promise<void>, assertion: () => Promise<void>) {
  await expect(async () => {
    await action();
    await assertion();
  }).toPass({ timeout: 30_000, intervals: [250, 500, 1000] });
}

/** Asserts the page has no horizontal scroll. */
export async function expectNoHorizontalOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, `horizontal overflow on ${label}`).toBeLessThanOrEqual(0);
}
