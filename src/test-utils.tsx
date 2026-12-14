import { configureAxe } from "vitest-axe";

/**
 * axe-core configured for jsdom.
 *
 * - `color-contrast`: needs real layout and computed styles (jsdom has neither, and
 *   component colors come from Tailwind/CSS variables that are not loaded in tests), so
 *   axe can only report "incomplete" there. Contrast has to be checked in a real browser.
 * - `region`: a page-level best practice ("all content inside landmarks"). We render
 *   single components, not whole pages, so it would flag every test.
 */
export const axe = configureAxe({
  rules: {
    "color-contrast": { enabled: false },
    region: { enabled: false },
  },
});
