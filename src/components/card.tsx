import { forwardRef, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "../lib/cn";
import { Paper } from "./paper";

export const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function Card({ className, ...rest }, ref) {
  return <Paper ref={ref} elevation={1} {...rest} className={cn("overflow-hidden", className)} />;
});
Card.displayName = "Card";

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardContent(
  { className, ...rest },
  ref,
) {
  return <div {...rest} ref={ref} className={cn("px-4 py-4", className)} />;
});
CardContent.displayName = "CardContent";

export const CardActions = forwardRef<HTMLDivElement, { className?: string; children: ReactNode }>(function CardActions(
  { className, children },
  ref,
) {
  return (
    <div ref={ref} className={cn("flex items-center gap-2 px-2 pb-2", className)}>
      {children}
    </div>
  );
});
CardActions.displayName = "CardActions";

type MediaProps = HTMLAttributes<HTMLDivElement> & { image?: string; src?: string; alt?: string };

export const CardMedia = forwardRef<HTMLElement, MediaProps>(function CardMedia({ image, src, alt, className, ...rest }, ref) {
  if (src) {
    return <img ref={ref as Ref<HTMLImageElement>} src={src} alt={alt ?? ""} className={cn("block w-full object-cover", className)} />;
  }
  return (
    <div
      {...rest}
      ref={ref as Ref<HTMLDivElement>}
      // Named image only when there is alt text; otherwise it is decorative (role="img" needs a name).
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      className={cn("block bg-cover bg-center bg-no-repeat", className)}
      style={{ backgroundImage: image ? `url(${image})` : undefined, ...rest.style }}
    />
  );
});
CardMedia.displayName = "CardMedia";

export const CardHeader = forwardRef<HTMLDivElement, { title: ReactNode; subheader?: ReactNode }>(function CardHeader(
  { title, subheader },
  ref,
) {
  return (
    <div ref={ref} className="px-4 pb-0 pt-4">
      <div className="text-xl font-medium leading-[1.6] tracking-[0.0075em]">{title}</div>
      {subheader ? <div className="text-sm text-[var(--md-text-secondary)]">{subheader}</div> : null}
    </div>
  );
});
CardHeader.displayName = "CardHeader";

export const CardActionArea = forwardRef<HTMLButtonElement, { className?: string; children: ReactNode; onClick?: () => void }>(
  function CardActionArea({ className, children, onClick }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        className={cn(
          "relative block w-full cursor-pointer overflow-hidden border-0 bg-transparent p-0 text-left",
          "hover:bg-[var(--md-action-hover)]",
          className,
        )}
      >
        {children}
      </button>
    );
  },
);
CardActionArea.displayName = "CardActionArea";
