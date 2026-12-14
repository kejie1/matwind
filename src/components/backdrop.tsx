import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";

type Props = HTMLAttributes<HTMLDivElement> & { open: boolean; children?: ReactNode };

export const Backdrop = forwardRef<HTMLDivElement, Props>(function Backdrop({ open, className, children, ...rest }, ref) {
  if (!open) return null;
  return (
    <div
      {...rest}
      ref={ref}
      className={cn("fixed inset-0 z-[1200] flex items-center justify-center bg-[var(--md-backdrop)]", className)}
    >
      {children}
    </div>
  );
});
Backdrop.displayName = "Backdrop";
