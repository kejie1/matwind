import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../lib/cn";

export const ButtonGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { variant?: "contained" | "outlined" | "text" }>(
  function ButtonGroup({ variant = "outlined", className, ...rest }, ref) {
    return (
      <div
        {...rest}
        ref={ref}
      role="group"
      className={cn(
        "inline-flex",
        "[&>button]:rounded-none [&>button:first-child]:rounded-l-[var(--md-radius)] [&>button:last-child]:rounded-r-[var(--md-radius)]",
        variant === "contained" &&
          "rounded-[var(--md-radius)] shadow-[var(--md-elev-2)] [&>button]:shadow-none [&>button]:hover:shadow-none [&>button]:active:shadow-none [&>button:not(:last-child)]:border-r [&>button:not(:last-child)]:border-[var(--md-group-divider)]",
        variant === "outlined" && "[&>button]:-ml-px [&>button:first-child]:ml-0",
        variant === "text" && "[&>button]:-ml-px [&>button:first-child]:ml-0",
          className,
        )}
      />
    );
  },
);
ButtonGroup.displayName = "ButtonGroup";
