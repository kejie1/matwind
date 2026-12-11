import { forwardRef, useEffect, useRef, type ReactNode } from "react";
import { useMergeRefs } from "../lib/ref";

type Props = { open: boolean; onClose: () => void; children: ReactNode };

export const Modal = forwardRef<HTMLDialogElement, Props>(function Modal({ open, onClose, children }, ref) {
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
