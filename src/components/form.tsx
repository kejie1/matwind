import { forwardRef, type HTMLAttributes, type LabelHTMLAttributes } from "react";
import { cn } from "../lib/cn";

export const FormControl = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function FormControl(
  { className, ...rest },
  ref,
) {
  return <div {...rest} ref={ref} className={cn("inline-flex flex-col align-top", className)} />;
});
FormControl.displayName = "FormControl";

export const FormGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { row?: boolean }>(function FormGroup(
  { row, className, ...rest },
  ref,
) {
  return <div {...rest} ref={ref} className={cn("flex", row ? "flex-row flex-wrap" : "flex-col", className)} />;
});
FormGroup.displayName = "FormGroup";

export const FormLabel = forwardRef<HTMLLabelElement, LabelHTMLAttributes<HTMLLabelElement>>(function FormLabel(
  { className, ...rest },
  ref,
) {
  return (
    <label
      {...rest}
      ref={ref}
      className={cn("mb-1 text-xs leading-[1.66] tracking-[0.03333em] text-[var(--md-text-secondary)]", className)}
    />
  );
});
FormLabel.displayName = "FormLabel";

export const FormHelperText = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(function FormHelperText(
  { className, ...rest },
  ref,
) {
  return (
    <p
      {...rest}
      ref={ref}
      className={cn("mx-[14px] mt-[3px] mb-0 text-xs leading-[1.66] tracking-[0.03333em] text-[var(--md-text-secondary)]", className)}
    />
  );
});
FormHelperText.displayName = "FormHelperText";
