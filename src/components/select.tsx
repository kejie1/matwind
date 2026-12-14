import {
  Children,
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { useAnchorBox } from "../lib/anchor";
import { cn } from "../lib/cn";
import { itemNodes, onPopupKey } from "../lib/keys";
import { useMergeRefs } from "../lib/ref";
import { RippleLayer, useRipple } from "./ripple";

export const MenuItemRole = createContext<"option" | "menuitem">("option");

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden>
      <path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
    </svg>
  );
}

export const SelectGroup = forwardRef<HTMLLIElement, { children: ReactNode }>(function SelectGroup({ children }, ref) {
  return (
    <li
      ref={ref}
      role="presentation"
      className="pointer-events-none sticky top-0 z-[1] bg-[var(--md-surface-8)] px-4 py-2 text-sm font-medium text-[var(--md-primary)]"
    >
      {children}
    </li>
  );
});
SelectGroup.displayName = "SelectGroup";

type ItemProps = {
  value: string;
  children: ReactNode;
  selected?: boolean;
  onPick?: (value: string) => void;
  checkmark?: boolean;
  id?: string;
};

export const MenuItem = forwardRef<HTMLButtonElement, ItemProps>(function MenuItem(
  { value, children, selected, onPick, checkmark, id },
  ref,
) {
  const role = useContext(MenuItemRole);
  const ripple = useRipple();
  const setRef = useMergeRefs(ripple.ref, ref);
  return (
    <li role="presentation">
      <button
        type="button"
        role={role}
        id={id}
        aria-selected={role === "option" ? !!selected : undefined}
        tabIndex={-1}
        ref={setRef}
        {...ripple.bind}
        className={cn(
          "relative flex min-h-12 w-full items-center overflow-hidden border-0 bg-transparent px-4 text-left text-[1rem] leading-[1.5] tracking-[0.00938em]",
          "cursor-pointer text-[var(--md-text)] hover:bg-[var(--md-action-hover)] md-focus",
          selected && "bg-[var(--md-action-selected)] text-[var(--md-primary)]",
        )}
        onClick={() => onPick?.(value)}
      >
        <RippleLayer ripples={ripple.ripples} />
        {checkmark ? <span className="relative z-[1] mr-3 inline-flex w-6 shrink-0">{selected ? <CheckIcon /> : null}</span> : null}
        <span className="relative z-[1]">{children}</span>
      </button>
    </li>
  );
});
MenuItem.displayName = "MenuItem";

function itemValue(child: ReactElement): string | undefined {
  const v = (child.props as { value?: unknown }).value;
  return typeof v === "string" ? v : undefined;
}

type SelectProps = {
  label: string;
  value: string | string[];
  onChange: (value: string | string[]) => void;
  children: ReactNode;
  fullWidth?: boolean;
  disabled?: boolean;
  multiple?: boolean;
  placeholder?: string;
  renderValue?: (value: string | string[]) => ReactNode;
  checkmark?: boolean;
};

export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  { label, value, onChange, children, fullWidth, disabled, multiple, placeholder, renderValue, checkmark },
  ref,
) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLButtonElement>(null);
  const setBox = useMergeRefs(box, ref);
  const menu = useRef<HTMLUListElement>(null);
  const focusIntent = useRef<"selected" | "first" | "last">("selected");
  const id = useId();
  const listId = `${id}-list`;
  const place = useAnchorBox(open, open ? box.current : null);
  const selected = Array.isArray(value) ? value : value ? [value] : [];
  const hasValue = selected.length > 0;
  const shrink = open || hasValue || !!placeholder;

  const nodes = Children.toArray(children).filter(isValidElement) as ReactElement[];
  const items = nodes.filter((c) => itemValue(c) != null) as ReactElement<{
    value: string;
    children: ReactNode;
  }>[];
  const labels = selected.map((v) => items.find((c) => c.props.value === v)?.props.children).filter(Boolean);
  const shown = renderValue
    ? renderValue(value)
    : hasValue
      ? multiple
        ? labels.join(", ")
        : labels[0]
      : (placeholder ?? "\u00a0");

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (box.current?.contains(t) || menu.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      setOpen(false);
      box.current?.focus();
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const ready = place != null;
  useEffect(() => {
    if (!open || !ready || !menu.current) return;
    const options = itemNodes(menu.current, "option");
    const intent = focusIntent.current;
    const target =
      intent === "first"
        ? options[0]
        : intent === "last"
          ? options[options.length - 1]
          : (options.find((el) => el.getAttribute("aria-selected") === "true") ?? options[0]);
    target?.focus();
  }, [open, ready]);

  const pick = (v: string) => {
    if (multiple) {
      onChange(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
      return;
    }
    onChange(v);
    setOpen(false);
    box.current?.focus();
  };

  const openWith = (intent: "selected" | "first" | "last") => {
    focusIntent.current = intent;
    setOpen(true);
  };

  const onTriggerKey = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled || open) return;
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openWith("selected");
    } else if (e.key === "ArrowUp" || e.key === "End") {
      e.preventDefault();
      openWith("last");
    } else if (e.key === "Home") {
      e.preventDefault();
      openWith("first");
    }
  };

  return (
    <div
      className={cn("md-field", fullWidth && "md-field-full")}
      data-variant="outlined"
      data-size="medium"
      data-focus={open ? "1" : "0"}
      data-shrink={shrink ? "1" : "0"}
      data-disabled={disabled ? "1" : "0"}
    >
      <span className="md-field-label" id={`${id}-label`}>
        {label}
      </span>
      <button
        type="button"
        ref={setBox}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-labelledby={`${id}-label ${id}-value`}
        className="md-field-wrap cursor-pointer border-0 bg-transparent text-left disabled:cursor-default"
        onClick={() => {
          if (disabled) return;
          focusIntent.current = "selected";
          setOpen((o) => !o);
        }}
        onKeyDown={onTriggerKey}
      >
        <span
          id={`${id}-value`}
          className={cn(
            "md-field-input flex min-h-[1.4375em] flex-wrap items-center gap-1 pr-8",
            !hasValue && placeholder && "text-[var(--md-text-secondary)]",
          )}
        >
          {shown}
        </span>
        <svg
          className={cn(
            "pointer-events-none absolute right-1.5 top-1/2 size-6 -translate-y-1/2 text-[var(--md-action-active)] transition-transform duration-[var(--md-duration-shortest)]",
            open && "rotate-180",
          )}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden
        >
          <path d="M7 10l5 5 5-5z" />
        </svg>
        <fieldset className="md-field-notch" aria-hidden>
          <legend className="md-field-legend">
            <span>{label}</span>
          </legend>
        </fieldset>
      </button>
      {open && place ? (
        <ul
          ref={menu}
          id={listId}
          role="listbox"
          aria-labelledby={`${id}-label`}
          aria-multiselectable={multiple || undefined}
          className="md-menu"
          style={{
            position: "fixed",
            top: place.bottom + 4,
            left: place.left,
            width: place.width,
            zIndex: 1300,
          }}
          onKeyDown={(e) =>
            onPopupKey(e, "option", {
              onEscape: () => {
                setOpen(false);
                box.current?.focus();
              },
              onTab: () => setOpen(false),
            })
          }
        >
          {nodes.map((child, i) => {
            const v = itemValue(child);
            if (v == null) return child;
            return cloneElement(child as ReactElement<ItemProps>, {
              key: child.key ?? v ?? i,
              selected: selected.includes(v),
              checkmark,
              onPick: pick,
              id: `${listId}-opt-${v}`,
            });
          })}
        </ul>
      ) : null}
    </div>
  );
});
Select.displayName = "Select";
