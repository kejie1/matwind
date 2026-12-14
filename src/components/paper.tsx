import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../lib/cn";

// Dark mode lightens higher surfaces (Material 2 elevation overlay); light keeps #fff.
const elev: Record<number, string> = {
  0: "shadow-none bg-[var(--md-surface)]",
  1: "shadow-[var(--md-elev-1)] bg-[var(--md-surface-1)]",
  2: "shadow-[var(--md-elev-2)] bg-[var(--md-surface-2)]",
  4: "shadow-[var(--md-elev-4)] bg-[var(--md-surface-4)]",
  8: "shadow-[var(--md-elev-8)] bg-[var(--md-surface-8)]",
  24: "shadow-[var(--md-elev-24)] bg-[var(--md-surface-24)]",
};

export const Paper = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement> & { elevation?: 0 | 1 | 2 | 4 | 8 | 24; variant?: "elevation" | "outlined" }
>(function Paper({ elevation = 1, variant = "elevation", className, ...rest }, ref) {
  return (
    <div
      {...rest}
      ref={ref}
      className={cn(
        "rounded-[var(--md-radius)] text-[var(--md-text)]",
        variant === "outlined" ? "shadow-none bg-[var(--md-surface)] ring-1 ring-[var(--md-divider)]" : elev[elevation],
        className,
      )}
    />
  );
});
Paper.displayName = "Paper";
