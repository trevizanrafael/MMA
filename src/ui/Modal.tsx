import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useActionHandler } from '../input/inputContext';
import styles from './Modal.module.css';

interface ModalProps {
  title: string;
  children: ReactNode;
  actions: ReactNode;
  /** Precisa ser estável entre renderizações. */
  onClose: () => void;
}

export function Modal({ title, children, actions, onClose }: ModalProps) {
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  useActionHandler('back', onClose);

  useLayoutEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.modal}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id={titleId}>{title}</h2>
      <div className={styles.body}>{children}</div>
      <div className={styles.actions}>{actions}</div>
    </dialog>
  );
}
