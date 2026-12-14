import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, expect } from "vitest";
import type { AxeMatchers } from "vitest-axe/matchers";
import * as axeMatchers from "vitest-axe/matchers";

expect.extend(axeMatchers);

// axe-core probes <canvas> (icon-ligature detection); jsdom does not implement it and
// logs a "Not implemented" error per call. Returning null makes axe skip that check quietly.
HTMLCanvasElement.prototype.getContext = (() => null) as unknown as HTMLCanvasElement["getContext"];

// jsdom (26) ships HTMLDialogElement without show()/showModal()/close(). Dialog, Modal and
// Drawer are native <dialog>s, so emulate the parts of the spec they rely on: the open
// attribute, initial focus (autofocus, else the first focusable descendant), Escape firing a
// cancelable "cancel" then closing the top-most modal, focus restore on close, and an async
// "close" event. Inertness of the page behind a modal is NOT emulated; e2e covers that.
if (typeof HTMLDialogElement !== "undefined" && typeof HTMLDialogElement.prototype.showModal !== "function") {
  const FOCUSABLE =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const restore = new WeakMap<HTMLDialogElement, Element | null>();
  const modals: HTMLDialogElement[] = [];
  const proto = HTMLDialogElement.prototype;
  if (!Object.getOwnPropertyDescriptor(proto, "open")) {
    Object.defineProperty(proto, "open", {
      configurable: true,
      get(this: HTMLDialogElement) {
        return this.hasAttribute("open");
      },
      set(this: HTMLDialogElement, v: boolean) {
        this.toggleAttribute("open", !!v);
      },
    });
  }
  proto.show = function show(this: HTMLDialogElement) {
    if (this.open) return;
    this.setAttribute("open", "");
  };
  proto.showModal = function showModal(this: HTMLDialogElement) {
    if (this.open) throw new DOMException("The dialog is already open.", "InvalidStateError");
    if (!this.isConnected) throw new DOMException("The dialog is not connected.", "InvalidStateError");
    restore.set(this, document.activeElement);
    this.setAttribute("open", "");
    modals.push(this);
    const target = this.querySelector<HTMLElement>("[autofocus]") ?? this.querySelector<HTMLElement>(FOCUSABLE);
    target?.focus();
  };
  proto.close = function close(this: HTMLDialogElement, returnValue?: string) {
    if (!this.open) return;
    this.removeAttribute("open");
    if (returnValue !== undefined) this.returnValue = returnValue;
    const i = modals.indexOf(this);
    if (i >= 0) modals.splice(i, 1);
    const prev = restore.get(this);
    restore.delete(this);
    if (prev instanceof HTMLElement && prev.isConnected) prev.focus();
    setTimeout(() => this.dispatchEvent(new Event("close")), 0);
  };
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    const top = modals[modals.length - 1];
    if (!top) return;
    if (top.dispatchEvent(new Event("cancel", { cancelable: true }))) top.close();
  });
  afterEach(() => {
    modals.length = 0;
  });
}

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
