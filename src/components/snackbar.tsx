import { forwardRef, useEffect, useRef, type ReactNode } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  message: string;
  autoHideDuration?: number;
  action?: ReactNode;
};

export const Snackbar = forwardRef<HTMLDivElement, Props>(function Snackbar(
  { open, onClose, message, autoHideDuration = 4000, action },
  ref,
) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => onCloseRef.current(), autoHideDuration);
    return () => window.clearTimeout(t);
  }, [open, autoHideDuration]);

  if (!open) return null;
  return (
    <div ref={ref} className="md-snack" role="status">
      <span className="min-w-0 flex-1">{message}</span>
      {action ? <span className="ml-4 shrink-0">{action}</span> : null}
    </div>
  );
});
Snackbar.displayName = "Snackbar";
