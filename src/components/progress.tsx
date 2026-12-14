import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../lib/cn";

type CircularProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & { size?: number; value?: number };

export const CircularProgress = forwardRef<HTMLSpanElement, CircularProps>(function CircularProgress(
  { size = 40, value, className, style, ...rest },
  ref,
) {
  const determinate = value != null;
  const c = 2 * Math.PI * 20.2;
  return (
    <span
      {...rest}
      ref={ref}
      role="progressbar"
      aria-valuenow={determinate ? Math.round(value) : undefined}
      className={cn("inline-flex text-[var(--md-primary)]", className)}
      style={{ width: size, height: size, ...style }}
    >
      <svg className={cn("size-full", determinate ? "-rotate-90" : "md-spin")} viewBox="22 22 44 44">
        <circle
          cx="44"
          cy="44"
          r="20.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.6"
          strokeDasharray={determinate ? c : "80px, 200px"}
          strokeDashoffset={determinate ? c - (value / 100) * c : undefined}
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
});
CircularProgress.displayName = "CircularProgress";

export const LinearProgress = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { value?: number }>(
  function LinearProgress({ value, className, ...rest }, ref) {
    const determinate = value != null;
    return (
      <div
        {...rest}
        ref={ref}
        role="progressbar"
        aria-valuenow={determinate ? Math.round(value) : undefined}
        className={cn("relative h-1 overflow-hidden rounded bg-[color-mix(in_srgb,var(--md-primary)_24%,transparent)]", className)}
      >
        {determinate ? (
          <span
            className="absolute inset-y-0 left-0 bg-[var(--md-primary)] transition-[width] duration-[var(--md-duration-short)] ease-[var(--md-ease)]"
            style={{ width: `${value}%` }}
          />
        ) : (
          <span className="md-lin absolute inset-y-0 bg-[var(--md-primary)]" />
        )}
      </div>
    );
  },
);
LinearProgress.displayName = "LinearProgress";

export const Skeleton = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement> & { variant?: "text" | "circular" | "rectangular" }>(
  function Skeleton({ variant = "text", className, ...rest }, ref) {
    return (
      <span
        {...rest}
        ref={ref}
        className={cn(
          "md-skel",
          variant === "text" && "h-[1.2em] w-full rounded-[var(--md-radius)]",
          variant === "circular" && "rounded-full",
          variant === "rectangular" && "rounded-[var(--md-radius)]",
          className,
        )}
      />
    );
  },
);
Skeleton.displayName = "Skeleton";
