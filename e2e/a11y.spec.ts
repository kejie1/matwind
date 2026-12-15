import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { catalog, docsNav, liveItems } from "../src/catalog";
import { describeViolations, unexpected } from "./known-a11y";

// Full axe-core scans in real Chromium, INCLUDING color-contrast (which jsdom cannot do).
// Known, tracked problems are listed in ./known-a11y.ts; anything else fails.
// Every page is scanned twice: light, and dark (localStorage "matwind-theme" = "dark" is set before
// load, so <html class="dark"> is applied by the inline script in index.html on first paint).

const docsRoutes = ["/", ...docsNav.map((d) => d.href), "/components", ...catalog.map((g) => "/" + g.id)];
const componentRoutes = liveItems().map((i) => "/" + i.group.id + "/" + i.id);

async function visit(page: Page, path: string) {
  await page.goto(path + "?lang=en");
  await expect(page.locator("html")).toHaveClass(new RegExp("\\b" + (await page.evaluate(() => localStorage.getItem("matwind-theme"))) + "\\b"));
  await expect(page.locator("main, #root").first()).toBeVisible();
  await page.waitForLoadState("networkidle");
  // Let entry transitions (ripples, fades) settle so contrast is measured on final colors.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
}

async function scan(page: Page, path: string) {
  // Freeze transitions so contrast is measured on final colors, not mid-fade (e.g. a Select
  // label animating to the primary color on focus).
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
  // Don't measure transient hover tints left behind by the last click.
  await page.mouse.move(0, 0);
  await page.waitForTimeout(50);
  const res = await new AxeBuilder({ page }).options({ ancestry: true }).analyze();
  const bad = unexpected(res.violations, path);
  expect(bad, "Unexpected axe violations on " + path + ":\n" + describeViolations(bad)).toEqual([]);
}

for (const theme of ["light", "dark"] as const) {
  test.describe("theme: " + theme, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("matwind-theme", t), theme);
    });
    test.describe(`axe (${theme}): docs pages`, () => {
      for (const path of docsRoutes) {
        test(path, async ({ page }) => {
          await visit(page, path);
          await scan(page, path);
        });
      }
    });

    test.describe(`axe (${theme}): component pages`, () => {
      for (const path of componentRoutes) {
        test(path, async ({ page }) => {
          await visit(page, path);
          await scan(page, path);
        });
      }
    });

    test.describe(`axe (${theme}): open overlays`, () => {
      test("Dialog open", async ({ page }) => {
        await visit(page, "/feedback/dialog");
        await page.getByRole("button", { name: "Open dialog" }).click();
        await expect(page.getByRole("dialog", { name: "Use location service?" })).toBeVisible();
        await scan(page, "/feedback/dialog");
      });

      test("Select open", async ({ page }) => {
        await visit(page, "/inputs/select");
        await page.getByRole("button", { name: /City/ }).first().click();
        await expect(page.getByRole("listbox")).toBeVisible();
        await scan(page, "/inputs/select");
      });

      test("Menu open", async ({ page }) => {
        await visit(page, "/navigation/menu");
        await page.getByRole("button", { name: "Open menu" }).first().click();
        await expect(page.getByRole("menu")).toBeVisible();
        await scan(page, "/navigation/menu");
      });
    });
  });
}
