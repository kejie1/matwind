import { forwardRef, type ReactNode, type Ref } from "react";
import { cn } from "../lib/cn";

type Props = {
  className?: string;
  orientation?: "horizontal" | "vertical";
  children?: ReactNode;
  flexItem?: boolean;
};

export const Divider = forwardRef<HTMLElement, Props>(function Divider(
  { className, orientation = "horizontal", children, flexItem },
  ref,
) {
  if (children) {
    return (
      <div ref={ref as Ref<HTMLDivElement>} role="separator" className={cn("flex items-center gap-4 text-sm text-[var(--md-text-secondary)]", className)}>
        <span className="h-px flex-1 bg-[var(--md-divider)]" />
        {children}
        <span className="h-px flex-1 bg-[var(--md-divider)]" />
      </div>
    );
  }
  if (orientation === "vertical") {
    return (
      <hr
        ref={ref as Ref<HTMLHRElement>}
        className={cn(
          "m-0 w-0 self-stretch border-0 border-l border-solid border-[var(--md-divider)]",
          flexItem && "h-auto",
          className,
        )}
      />
    );
  }
  return <hr ref={ref as Ref<HTMLHRElement>} className={cn("m-0 border-0 border-t border-solid border-[var(--md-divider)]", className)} />;
});
Divider.displayName = "Divider";
