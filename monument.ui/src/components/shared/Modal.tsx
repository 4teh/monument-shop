import { useLayoutEffect, useRef, type ReactNode } from 'react';

interface ModalProps {
  title: string;
  onClose: () => void;
  className?: string;
  children: ReactNode;
}

/** The native dialog keeps the focus inside, closes on Escape and returns the focus afterwards. */
export const Modal = ({ title, onClose, className = '', children }: ModalProps) => {
  const ref = useRef<HTMLDialogElement>(null);

  // A layout effect: the focus is returned only if the dialog is closed while it is still in the document.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={onClose}
      className={`m-auto w-[calc(100%-2rem)] bg-white rounded-2xl p-6 sm:p-8 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm animate-fade-in ${className}`}
    >
      <h2 className="text-2xl font-bold text-slate-900 mb-5">{title}</h2>
      {children}
    </dialog>
  );
};
