import { forwardRef, useEffect, useRef, type ReactNode } from "react";
import { useMergeRefs } from "../lib/ref";

type Props = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
};

export const Modal = forwardRef<HTMLDialogElement, Props>(function Modal({ open, onClose, children, ...aria }, ref) {
  const local = useRef<HTMLDialogElement>(null);
  const setRef = useMergeRefs(local, ref);
  useEffect(() => {
    const el = local.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);
  return (
    <dialog
      ref={setRef}
      {...aria}
      className="md-dialog"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === local.current) onClose();
      }}
    >
      <div onClick={(e) => e.stopPropagation()}>{children}</div>
    </dialog>
  );
});
Modal.displayName = "Modal";
