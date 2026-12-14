import { cloneElement, forwardRef, isValidElement, useEffect, useId, useState, type ReactElement, type ReactNode } from "react";
import { cn } from "../lib/cn";

type Props = {
  title: string;
  placement?: "top" | "bottom" | "left" | "right";
  children: ReactNode;
};

export const Tooltip = forwardRef<HTMLSpanElement, Props>(function Tooltip({ title, placement = "top", children }, ref) {
  const id = useId();
  const [on, setOn] = useState(false);
  // WCAG 1.4.13: a hover/focus tooltip must be dismissible without moving the pointer or focus.
  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOn(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [on]);
  let child = children;
  if (on && isValidElement(children)) {
    const prev = (children.props as { "aria-describedby"?: string })["aria-describedby"];
    child = cloneElement(children as ReactElement<{ "aria-describedby"?: string }>, {
      "aria-describedby": [id, prev].filter(Boolean).join(" "),
    });
  }
  return (
    <span
      ref={ref}
      className="relative inline-flex"
      onMouseEnter={() => setOn(true)}
      onMouseLeave={() => setOn(false)}
      onFocus={() => setOn(true)}
      onBlur={() => setOn(false)}
    >
      {child}
      <span role="tooltip" id={id} aria-hidden={on ? undefined : true} data-place={placement} className={cn("md-tooltip", on && "md-tooltip-on")}>
        {title}
      </span>
    </span>
  );
});
Tooltip.displayName = "Tooltip";
