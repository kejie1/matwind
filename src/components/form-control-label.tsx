import { forwardRef, type ReactElement, type ReactNode } from "react";
import { cn } from "../lib/cn";

type Props = {
  control: ReactElement;
  label: ReactNode;
  disabled?: boolean;
  className?: string;
};

export const FormControlLabel = forwardRef<HTMLLabelElement, Props>(function FormControlLabel(
  { control, label, disabled, className },
  ref,
) {
  return (
    <label
      ref={ref}
      className={cn(
        "inline-flex cursor-pointer items-center align-middle [-webkit-tap-highlight-color:transparent]",
        "-ml-[11px] mr-4",
        disabled && "cursor-default text-[var(--md-text-disabled)]",
        className,
      )}
    >
      {control}
      <span className="text-[1rem] leading-[1.5] tracking-[0.00938em]">{label}</span>
    </label>
  );
});
FormControlLabel.displayName = "FormControlLabel";
