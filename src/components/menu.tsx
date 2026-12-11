import { forwardRef, useEffect, useRef, type ReactNode } from "react";
import { useAnchorBox } from "../lib/anchor";
import { cn } from "../lib/cn";
import { itemNodes, onPopupKey } from "../lib/keys";
import { useMergeRefs } from "../lib/ref";
import { MenuItemRole } from "./select";

type MenuProps = {
  open: boolean;
  onClose: () => void;
  anchor: HTMLElement | null;
  children: ReactNode;
};

export const Menu = forwardRef<HTMLUListElement, MenuProps>(function Menu({ open, onClose, anchor, children }, ref) {
  const menu = useRef<HTMLUListElement>(null);
  const setMenu = useMergeRefs(menu, ref);
  const place = useAnchorBox(open, open ? anchor : null);
  const ready = place != null;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (menu.current?.contains(t) || anchor?.contains(t)) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      onClose();
      anchor?.focus();
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, anchor]);

  useEffect(() => {
    if (!open || !ready || !menu.current) return;
    itemNodes(menu.current, "menuitem")[0]?.focus();
  }, [open, ready]);

  if (!open || !anchor || !place) return null;
  return (
    <MenuItemRole.Provider value="menuitem">
      <ul
        ref={setMenu}
        role="menu"
        aria-orientation="vertical"
        className={cn("md-menu")}
        style={{ position: "fixed", top: place.bottom + 4, left: place.left, minWidth: place.width, zIndex: 1300 }}
        onKeyDown={(e) =>
          onPopupKey(e, "menuitem", {
            onEscape: () => {
              onClose();
              anchor.focus();
            },
            onTab: () => onClose(),
          })
        }
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest("[role='menuitem']")) return;
          const trigger = anchor;
          queueMicrotask(() => {
            if (!menu.current) trigger.focus();
          });
        }}
      >
        {children}
      </ul>
    </MenuItemRole.Provider>
  );
});
Menu.displayName = "Menu";

export const MenuList = forwardRef<HTMLUListElement, { children: ReactNode; className?: string }>(function MenuList(
  { children, className },
  ref,
) {
  return (
    <ul ref={ref} role="menu" className={cn("md-menu", className)}>
      {children}
    </ul>
  );
});
MenuList.displayName = "MenuList";

export { MenuItem } from "./select";
