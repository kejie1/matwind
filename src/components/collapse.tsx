import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";

type ShowProps = { in: boolean; children: ReactNode; className?: string };

export const Collapse = forwardRef<HTMLDivElement, ShowProps>(function Collapse({ in: show, children, className }, ref) {
  return (
    <div ref={ref} className={cn("md-collapse", show && "md-collapse-on", className)}>
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
});
Collapse.displayName = "Collapse";

export const Fade = forwardRef<HTMLDivElement, ShowProps>(function Fade({ in: show, children, className }, ref) {
  return (
    <div
      ref={ref}
      className={cn(
        "transition-opacity duration-[var(--md-duration-short)] ease-[var(--md-ease)]",
        show ? "opacity-100" : "pointer-events-none opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
});
Fade.displayName = "Fade";

export const Grow = forwardRef<HTMLDivElement, ShowProps>(function Grow({ in: show, children, className }, ref) {
  return (
    <div
      ref={ref}
      className={cn(
        "origin-center transition-[opacity,transform] duration-[var(--md-duration-short)] ease-[var(--md-ease)]",
        show ? "scale-100 opacity-100" : "pointer-events-none scale-75 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
});
Grow.displayName = "Grow";

export const Zoom = forwardRef<HTMLDivElement, ShowProps>(function Zoom({ in: show, children, className }, ref) {
  return (
    <div
      ref={ref}
      className={cn(
        "origin-center transition-[opacity,transform] duration-[var(--md-duration-shortest)] ease-[var(--md-ease)]",
        show ? "scale-100 opacity-100" : "pointer-events-none scale-0 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
});
Zoom.displayName = "Zoom";

type SlideProps = HTMLAttributes<HTMLDivElement> & {
  in: boolean;
  direction?: "up" | "down" | "left" | "right";
  children: ReactNode;
};

export const Slide = forwardRef<HTMLDivElement, SlideProps>(function Slide(
  { in: show, direction = "up", children, className, ...rest },
  ref,
) {
  const off =
    direction === "up"
      ? "translate-y-full"
      : direction === "down"
        ? "-translate-y-full"
        : direction === "left"
          ? "translate-x-full"
          : "-translate-x-full";
  return (
    <div
      {...rest}
      ref={ref}
      className={cn(
        "transition-transform duration-[var(--md-duration-short)] ease-[var(--md-ease)]",
        show ? "translate-x-0 translate-y-0" : off,
        className,
      )}
    >
      {children}
    </div>
  );
});
Slide.displayName = "Slide";
