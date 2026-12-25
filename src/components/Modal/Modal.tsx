import { useUiLanguage } from "../UiLanguage";
import "../../assets/styles/dialog-layout.scss";
import { useId, useLayoutEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Button } from "../Button/Button";
import "./modal.scss";

interface ModalAction {
  label: string;
  variant?: "primary" | "secondary" | "ghost";
  onClick: () => void;
}

export interface ModalProps {
  isOpen: boolean;
  onClose?: () => void;
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
  busy?: boolean;
  customClass?: string;
  actions?: ModalAction[];
  closeButton?: boolean;
  backdropClickable?: boolean;
}

export const Modal = ({
  isOpen, onClose, title, children, footer, width = 480, busy,
  customClass, actions, closeButton = true, backdropClickable = true,
}: ModalProps) => {
  const ref = useRef<HTMLDialogElement>(null);
  const backdropPressed = useRef(false);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!isOpen || !dialog) return;
    const previousFocus = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  const requestClose = () => {
    if (!busy) onClose?.();
  };

  const { translate } = useUiLanguage();
  if (!isOpen) return null;

  return (
    <dialog
      ref={ref}
      className={`workspace-popup${customClass ? ` ${customClass}` : ""}`}
      style={{ "--popup-width": `${width}px` } as CSSProperties}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : translate("Dialog")}
      aria-busy={busy || undefined}
      {...{ closedby: busy ? "none" : undefined }}
      onKeyDown={(event) => { if (busy && event.key === "Escape") event.preventDefault(); }}
      onCancel={(event) => { event.preventDefault(); requestClose(); }}
      onPointerDown={(event) => { backdropPressed.current = event.target === event.currentTarget; }}
      onClick={(event) => {
        if (backdropClickable && backdropPressed.current && event.target === event.currentTarget) requestClose();
        backdropPressed.current = false;
      }}
    >
      <div className="workspace-popup-panel">
        {(title || (onClose && closeButton)) && (
          <header className="workspace-popup-header">
            {title && <h2 id={titleId}>{title}</h2>}
            {onClose && closeButton && (
              <button type="button" className="workspace-popup-close" aria-label={translate("Close dialog")}
                onClick={requestClose} disabled={busy}>×</button>
            )}
          </header>
        )}
        <div className="workspace-popup-body">
          {children}
          <div id={`${titleId}-feedback`} data-popup-feedback role="status" />
        </div>
        {(footer || Boolean(actions?.length)) && (
          <footer className="workspace-popup-footer">
            {footer ?? actions?.map(({ label, variant = "secondary", onClick }, index) => (
              <Button key={index} label={label} variant={variant} onClick={onClick} isDisabled={busy} />
            ))}
          </footer>
        )}
      </div>
    </dialog>
  );
};

