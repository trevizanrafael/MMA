import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useActionHandler } from '../input/inputContext';
import styles from './Modal.module.css';

interface ModalProps {
  title: string;
  children: ReactNode;
  actions: ReactNode;
  /** Precisa ser estável entre renderizações. */
  onClose: () => void;
  isWide?: boolean;
  /** Começa no primeiro botão de ação, mesmo com botões no conteúdo. */
  startsOnAction?: boolean;
}

export function Modal({ title, children, actions, onClose, isWide = false, startsOnAction = false }: ModalProps) {
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  useActionHandler('back', onClose);

  useLayoutEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog?.showModal();
    if (startsOnAction) dialog?.querySelector<HTMLElement>(`.${styles.actions} button`)?.focus();
    return () => {
      dialog?.close();
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [startsOnAction]);

  return (
    <dialog
      ref={ref}
      className={`${styles.modal} ${isWide ? styles.wide : ''}`}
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
