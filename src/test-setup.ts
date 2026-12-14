import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, expect } from "vitest";
import type { AxeMatchers } from "vitest-axe/matchers";
import * as axeMatchers from "vitest-axe/matchers";

expect.extend(axeMatchers);

// axe-core probes <canvas> (icon-ligature detection); jsdom does not implement it and
// logs a "Not implemented" error per call. Returning null makes axe skip that check quietly.
HTMLCanvasElement.prototype.getContext = (() => null) as unknown as HTMLCanvasElement["getContext"];

// Vitest globals are off, so Testing Library cannot register its own cleanup.
afterEach(() => cleanup());

// vitest-axe/extend-expect still augments the legacy `Vi` namespace, which current
// Vitest no longer reads, so declare the matcher types here. `Matchers` is the
// extension point Vitest documents for custom matchers; `Assertion` changed its type
// parameters in Vitest 5, so augmenting it directly no longer type-checks.
declare module "vitest" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown> extends AxeMatchers {}
}
