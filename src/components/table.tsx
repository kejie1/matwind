import { createContext, forwardRef, useContext, type HTMLAttributes, type ReactNode, type TdHTMLAttributes, type ThHTMLAttributes } from "react";
import { cn } from "../lib/cn";

const Lvl = createContext<"head" | "body">("body");

export const TableContainer = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function TableContainer(
  { className, ...rest },
  ref,
) {
  return <div {...rest} ref={ref} className={cn("w-full overflow-auto", className)} />;
});
TableContainer.displayName = "TableContainer";

export const Table = forwardRef<HTMLTableElement, HTMLAttributes<HTMLTableElement>>(function Table({ className, ...rest }, ref) {
  return <table {...rest} ref={ref} className={cn("w-full border-collapse caption-bottom text-left", className)} />;
});
Table.displayName = "Table";

export const TableHead = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(function TableHead(
  { className, ...rest },
  ref,
) {
  return (
    <Lvl.Provider value="head">
      <thead {...rest} ref={ref} className={className} />
    </Lvl.Provider>
  );
});
TableHead.displayName = "TableHead";

export const TableBody = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(function TableBody(
  { className, ...rest },
  ref,
) {
  return (
    <Lvl.Provider value="body">
      <tbody {...rest} ref={ref} className={className} />
    </Lvl.Provider>
  );
});
TableBody.displayName = "TableBody";

export const TableRow = forwardRef<HTMLTableRowElement, HTMLAttributes<HTMLTableRowElement> & { hover?: boolean; selected?: boolean }>(
  function TableRow({ hover, selected, className, ...rest }, ref) {
    return (
      <tr
        {...rest}
        ref={ref}
        className={cn(
          hover && "hover:bg-[var(--md-action-hover)]",
          selected && "bg-[color-mix(in_srgb,var(--md-primary)_8%,transparent)]",
          className,
        )}
      />
    );
  },
);
TableRow.displayName = "TableRow";

export const TableFooter = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(function TableFooter(
  { className, ...rest },
  ref,
) {
  return (
    <Lvl.Provider value="body">
      <tfoot {...rest} ref={ref} className={className} />
    </Lvl.Provider>
  );
});
TableFooter.displayName = "TableFooter";

type CellProps = (TdHTMLAttributes<HTMLTableCellElement> | ThHTMLAttributes<HTMLTableCellElement>) & {
  align?: "left" | "right" | "center";
};

export const TableCell = forwardRef<HTMLTableCellElement, CellProps>(function TableCell({ align, className, ...rest }, ref) {
  const head = useContext(Lvl) === "head";
  const Tag = head ? "th" : "td";
  return (
    <Tag
      {...rest}
      ref={ref}
      className={cn(
        "border-b border-[var(--md-table-border)] px-4 py-4 text-sm leading-6 tracking-[0.01071em]",
        head && "font-medium",
        align === "right" && "text-right",
        align === "center" && "text-center",
        className,
      )}
    />
  );
});
TableCell.displayName = "TableCell";

type SortProps = {
  active?: boolean;
  direction?: "asc" | "desc";
  onClick?: () => void;
  children: ReactNode;
};

export const TableSortLabel = forwardRef<HTMLButtonElement, SortProps>(function TableSortLabel(
  { active, direction = "asc", onClick, children },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className="inline-flex cursor-pointer items-center border-0 bg-transparent p-0 font-medium text-inherit"
    >
      {children}
      <svg
        viewBox="0 0 24 24"
        className={cn(
          "ml-1 size-[18px] text-[var(--md-text-secondary)]",
          active ? "opacity-100" : "opacity-0",
          direction === "desc" && "rotate-180",
        )}
        fill="currentColor"
        aria-hidden
      >
        <path d="M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z" />
      </svg>
    </button>
  );
});
TableSortLabel.displayName = "TableSortLabel";

type PageProps = {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
};

export const TablePagination = forwardRef<HTMLDivElement, PageProps>(function TablePagination(
  { count, page, rowsPerPage, onPageChange },
  ref,
) {
  const from = count === 0 ? 0 : page * rowsPerPage + 1;
  const to = Math.min(count, (page + 1) * rowsPerPage);
  const last = Math.max(0, Math.ceil(count / rowsPerPage) - 1);
  return (
    <div ref={ref} className="flex items-center justify-end gap-6 px-2 py-1 text-sm text-[var(--md-text-secondary)]">
      <span>
        {from}–{to} of {count}
      </span>
      <span className="flex">
        <button
          type="button"
          aria-label="Go to previous page"
          disabled={page <= 0}
          className="inline-flex size-8 cursor-pointer items-center justify-center border-0 bg-transparent disabled:text-[var(--md-action-disabled)]"
          onClick={() => onPageChange(page - 1)}
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="Go to next page"
          disabled={page >= last}
          className="inline-flex size-8 cursor-pointer items-center justify-center border-0 bg-transparent disabled:text-[var(--md-action-disabled)]"
          onClick={() => onPageChange(page + 1)}
        >
          ›
        </button>
      </span>
    </div>
  );
});
TablePagination.displayName = "TablePagination";
