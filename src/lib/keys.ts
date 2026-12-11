import type { KeyboardEvent } from "react";

export function itemNodes(root: ParentNode, role: "option" | "menuitem") {
  return [...root.querySelectorAll<HTMLElement>(`[role="${role}"]`)].filter(
    (el) => !el.hasAttribute("disabled") && el.getAttribute("aria-disabled") !== "true",
  );
}

/** Move focus among items. Returns true when `key` was a navigation key. */
export function focusByKey(items: HTMLElement[], key: string) {
  if (!items.length) return false;
  const i = items.indexOf(document.activeElement as HTMLElement);
  let next = -1;
  if (key === "ArrowDown") next = i < 0 ? 0 : (i + 1) % items.length;
  else if (key === "ArrowUp") next = i < 0 ? items.length - 1 : (i - 1 + items.length) % items.length;
  else if (key === "Home") next = 0;
  else if (key === "End") next = items.length - 1;
  else return false;
  items[next]?.focus();
  return true;
}

export function onPopupKey(
  e: KeyboardEvent<HTMLElement>,
  role: "option" | "menuitem",
  actions: { onEscape: () => void; onTab: () => void },
) {
  if (e.key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    actions.onEscape();
    return;
  }
  if (e.key === "Tab") {
    actions.onTab();
    return;
  }
  if (e.key === "Enter" || e.key === " ") {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active.getAttribute("role") === role) {
      e.preventDefault();
      active.click();
    }
    return;
  }
  if (focusByKey(itemNodes(e.currentTarget, role), e.key)) e.preventDefault();
}
