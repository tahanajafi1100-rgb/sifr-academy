import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react';
import { cx } from './kit.tsx';

/** The browser's own modal: it traps focus, closes on Escape and makes the page behind it inert. */
export function Dialog({ open, onClose, label, className, children }: { open: boolean; onClose: () => void; label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  // Closing it properly gives the focus back to the button that opened it, also when the dialog leaves the page while open.
  useLayoutEffect(() => {
    const d = ref.current;
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={() => !ref.current?.open && onClose()}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cx('sheet', className)}
    >
      {open && children}
    </dialog>
  );
}
