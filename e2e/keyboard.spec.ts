import { expect, test, type Page } from "@playwright/test";

// Real keyboard flows in Chromium: things jsdom cannot do (native range stepping, native
// <dialog> focus handling and inertness) plus end-to-end Select / Menu interaction.

async function visit(page: Page, path: string) {
  await page.goto(path + "?lang=en");
  await page.waitForLoadState("networkidle");
}

/** The playground preview is the first live example on a component page. */
const first = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).first();

test.describe("Slider (native input type=range)", () => {
  test("arrow, Page and Home/End keys step the value natively", async ({ page }) => {
    await visit(page, "/inputs/slider");
    const slider = page.getByRole("slider", { name: "Volume" });
    await expect(slider).toHaveValue("40");
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await expect(slider).toHaveValue("41");
    await page.keyboard.press("ArrowUp");
    await expect(slider).toHaveValue("42");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowDown");
    await expect(slider).toHaveValue("40");
    await page.keyboard.press("PageUp");
    await expect(slider).toHaveValue("50"); // Chromium: 10% of the range
    await page.keyboard.press("PageDown");
    await expect(slider).toHaveValue("40");
    await page.keyboard.press("End");
    await expect(slider).toHaveValue("100");
    await page.keyboard.press("ArrowRight");
    await expect(slider).toHaveValue("100"); // clamped at max
    await page.keyboard.press("Home");
    await expect(slider).toHaveValue("0");
  });

  test("the custom track follows the native value", async ({ page }) => {
    await visit(page, "/inputs/slider");
    const slider = page.getByRole("slider", { name: "Volume" });
    const fill = slider.locator("xpath=..").locator("span").nth(1);
    await expect(fill).toHaveAttribute("style", /width: 40%/);
    await slider.focus();
    await page.keyboard.press("End");
    await expect(fill).toHaveAttribute("style", /width: 100%/);
  });

  test("disabled slider is skipped by Tab and ignores keys", async ({ page }) => {
    await visit(page, "/inputs/slider");
    await page.getByRole("switch").first().check(); // "disabled" knob in the playground
    const slider = page.getByRole("slider", { name: "Volume" });
    await expect(slider).toBeDisabled();
    await slider.focus().catch(() => {});
    await page.keyboard.press("ArrowRight");
    await expect(slider).toHaveValue("40");
  });
});

test.describe("Select", () => {
  test("open with the keyboard, move with arrows, pick with Enter, focus returns", async ({ page }) => {
    await visit(page, "/inputs/select");
    const trigger = first(page, /City/);
    await expect(trigger).toContainText("Kuala Lumpur");
    await trigger.focus();
    await page.keyboard.press("ArrowDown");
    const listbox = page.getByRole("listbox");
    await expect(listbox).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("option", { name: "Kuala Lumpur" })).toBeFocused(); // the selected option
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("option", { name: "Penang" })).toBeFocused();
    await page.keyboard.press("End");
    await expect(page.getByRole("option", { name: "Johor Bahru" })).toBeFocused();
    await page.keyboard.press("Home");
    await expect(page.getByRole("option", { name: "Kuala Lumpur" })).toBeFocused();
    await page.keyboard.press("ArrowUp"); // wraps
    await expect(page.getByRole("option", { name: "Johor Bahru" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(listbox).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toContainText("Johor Bahru");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("Escape closes without changing the value", async ({ page }) => {
    await visit(page, "/inputs/select");
    const trigger = first(page, /City/);
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("listbox")).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("listbox")).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toContainText("Kuala Lumpur");
  });
});

test.describe("Menu", () => {
  test("keyboard: open, navigate, activate, Escape returns focus", async ({ page }) => {
    await visit(page, "/navigation/menu");
    const button = first(page, "Open menu");
    await button.focus();
    await page.keyboard.press("Enter");
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    const items = menu.getByRole("menuitem");
    await expect(items.first()).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(items.nth(1)).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp"); // wraps to the last item
    await expect(items.last()).toBeFocused();
    await page.keyboard.press("Home");
    await expect(items.first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(menu).toBeVisible();
    await page.keyboard.press("End");
    await page.keyboard.press("Enter"); // activating an item closes the menu
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();
  });

  test("the menu is positioned under its button", async ({ page }) => {
    await visit(page, "/navigation/menu");
    const button = first(page, "Open menu");
    await button.click();
    const b = (await button.boundingBox())!;
    const m = (await page.getByRole("menu").boundingBox())!;
    expect(m.y).toBeGreaterThanOrEqual(b.y + b.height - 1);
    expect(Math.abs(m.x - b.x)).toBeLessThan(24);
  });
});

test.describe("Dialog (native modal <dialog>)", () => {
  test("focus moves in, Tab stays inside, Escape closes and restores focus", async ({ page }) => {
    await visit(page, "/feedback/dialog");
    const open = first(page, "Open dialog");
    await open.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Use location service?" });
    await expect(dialog).toBeVisible();
    const inside = () => page.evaluate(() => !!document.activeElement?.closest("dialog[open]"));
    await expect.poll(inside).toBe(true);

    // The page behind a modal dialog is inert: Tab never reaches it (it may pass through the
    // browser chrome, which shows up as <body>).
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      const where = await page.evaluate(() => {
        const a = document.activeElement;
        return a?.closest("dialog[open]") ? "dialog" : a === document.body ? "body" : (a?.outerHTML ?? "").slice(0, 80);
      });
      expect(["dialog", "body"]).toContain(where);
    }
    await expect(page.getByRole("link", { name: "Components" }).first()).not.toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
  });

  test("an action button closes it and focus returns to the opener; backdrop click closes", async ({ page }) => {
    await visit(page, "/feedback/dialog");
    const open = first(page, "Open dialog");
    await open.click();
    const dialog = page.getByRole("dialog", { name: "Use location service?" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Agree", exact: true }).press("Enter");
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();

    await open.click();
    await expect(dialog).toBeVisible();
    // Click the ::backdrop area (the <dialog> box itself, outside the paper).
    await page.mouse.click(5, 5);
    await expect(dialog).toBeHidden();
  });
});
