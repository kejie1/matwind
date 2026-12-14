import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type LiHTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useMergeRefs } from "../lib/ref";
import { RippleLayer, useRipple } from "./ripple";

export const List = forwardRef<HTMLUListElement, HTMLAttributes<HTMLUListElement>>(function List(
  { children, className, ...rest },
  ref,
) {
  return (
    <ul {...rest} ref={ref} className={cn("m-0 list-none p-0", className)}>
      {children}
    </ul>
  );
});
List.displayName = "List";

export const ListItem = forwardRef<HTMLLIElement, LiHTMLAttributes<HTMLLIElement>>(function ListItem(
  { children, className, ...rest },
  ref,
) {
  return (
    <li {...rest} ref={ref} className={cn("flex min-h-12 items-center gap-4 px-4 py-2", className)}>
      {children}
    </li>
  );
});
ListItem.displayName = "ListItem";

export const ListItemIcon = forwardRef<HTMLSpanElement, { children: ReactNode; className?: string }>(function ListItemIcon(
  { children, className },
  ref,
) {
  return (
    <span ref={ref} className={cn("inline-flex min-w-14 shrink-0 text-[var(--md-action-active)] [&>svg]:size-6", className)}>
      {children}
    </span>
  );
});
ListItemIcon.displayName = "ListItemIcon";

export const ListItemAvatar = forwardRef<HTMLSpanElement, { children: ReactNode }>(function ListItemAvatar({ children }, ref) {
  return (
    <span ref={ref} className="mr-0 min-w-14 shrink-0">
      {children}
    </span>
  );
});
ListItemAvatar.displayName = "ListItemAvatar";

export const ListSubheader = forwardRef<HTMLLIElement, { children: ReactNode; className?: string }>(function ListSubheader(
  { children, className },
  ref,
) {
  return (
    <li ref={ref} className={cn("sticky top-0 z-[1] bg-[var(--md-surface)] px-4 py-2 text-sm font-medium text-[var(--md-primary)]", className)}>
      {children}
    </li>
  );
});
ListSubheader.displayName = "ListSubheader";

export const ListItemText = forwardRef<HTMLSpanElement, { primary: ReactNode; secondary?: ReactNode }>(function ListItemText(
  { primary, secondary },
  ref,
) {
  return (
    <span ref={ref} className="min-w-0 flex-1">
      <span className="block text-base leading-[1.5] tracking-[0.00938em]">{primary}</span>
      {secondary ? (
        <span className="block text-[0.875rem] leading-[1.43] tracking-[0.01071em] text-[var(--md-text-secondary)]">
          {secondary}
        </span>
      ) : null}
    </span>
  );
});
ListItemText.displayName = "ListItemText";

export const ListItemButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }>(
  function ListItemButton({
  children,
  selected,
  className,
  disabled,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
  onKeyUp,
  ...rest
}, ref) {
  const ripple = useRipple(disabled);
  const setRef = useMergeRefs(ripple.ref, ref);
  return (
    <li>
      <button
        {...rest}
        type="button"
        disabled={disabled}
        ref={setRef}
        onPointerDown={(e) => {
          ripple.bind.onPointerDown(e);
          onPointerDown?.(e);
        }}
        onPointerUp={(e) => {
          ripple.bind.onPointerUp();
          onPointerUp?.(e);
        }}
        onPointerCancel={(e) => {
          ripple.bind.onPointerCancel();
          onPointerCancel?.(e);
        }}
        onKeyDown={(e) => {
          ripple.bind.onKeyDown(e);
          onKeyDown?.(e);
        }}
        onKeyUp={(e) => {
          ripple.bind.onKeyUp(e);
          onKeyUp?.(e);
        }}
        className={cn(
          "relative flex min-h-12 w-full items-center gap-4 overflow-hidden border-0 bg-transparent px-4 py-2 text-left",
          "cursor-pointer text-[var(--md-text)] hover:bg-[var(--md-action-hover)]",
          selected && "bg-[var(--md-action-selected)]",
          disabled && "pointer-events-none text-[var(--md-text-disabled)]",
          className,
        )}
      >
        <RippleLayer ripples={ripple.ripples} />
        <span className="relative z-[1] flex w-full items-center gap-4">{children}</span>
      </button>
    </li>
  );
});
ListItemButton.displayName = "ListItemButton";
