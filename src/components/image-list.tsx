import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";

type ListProps = HTMLAttributes<HTMLUListElement> & {
  cols?: number;
  gap?: number;
  rowHeight?: number | "auto";
  children?: ReactNode;
};

export const ImageList = forwardRef<HTMLUListElement, ListProps>(function ImageList(
  { cols = 2, gap = 4, rowHeight = 180, className, children, ...rest },
  ref,
) {
  return (
    <ul
      {...rest}
      ref={ref}
      className={cn("m-0 grid list-none overflow-auto p-0", className)}
      style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gap, ...rest.style }}
    >
      {children}
    </ul>
  );
});
ImageList.displayName = "ImageList";

type ItemProps = HTMLAttributes<HTMLLIElement> & { rowHeight?: number | "auto"; children?: ReactNode };

export const ImageListItem = forwardRef<HTMLLIElement, ItemProps>(function ImageListItem(
  { children, className, rowHeight = 180, ...rest },
  ref,
) {
  return (
    <li
      {...rest}
      ref={ref}
      className={cn("relative overflow-hidden [&>img]:size-full [&>img]:object-cover", className)}
      style={{ height: rowHeight === "auto" ? undefined : rowHeight, ...rest.style }}
    >
      {children}
    </li>
  );
});
ImageListItem.displayName = "ImageListItem";

export const ImageListItemBar = forwardRef<HTMLDivElement, { title: ReactNode; subtitle?: ReactNode; className?: string }>(
  function ImageListItemBar({ title, subtitle, className }, ref) {
    return (
      <div ref={ref} className={cn("absolute inset-x-0 bottom-0 bg-[rgba(0,0,0,0.5)] px-3 py-2 text-white", className)}>
        <div className="overflow-hidden text-ellipsis whitespace-nowrap text-sm">{title}</div>
        {subtitle ? <div className="overflow-hidden text-ellipsis whitespace-nowrap text-xs opacity-80">{subtitle}</div> : null}
      </div>
    );
  },
);
ImageListItemBar.displayName = "ImageListItemBar";
