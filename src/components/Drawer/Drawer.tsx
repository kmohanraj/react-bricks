import { useUiLanguage } from "../UiLanguage";
import "../../assets/styles/dialog-layout.scss";

import React, { type FC, useEffect, useContext, createContext, useRef } from "react";
import cx from "classnames";
import "./drawer.scss";

export interface DrawerProps {
  isOpen: boolean;
  onClose?: () => void;
  busy?: boolean;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
  position?: "left" | "right";
  closeButton?: boolean;
  backdropClickable?: boolean;
  level?: number;
}

// Context for tracking drawer nesting level
const DrawerContext = createContext<number>(0);

export const Drawer: FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  width = 500,
  position = "right",
  closeButton = true,
  backdropClickable = true,
  level,
  busy = false,
}) => {
  const panelRef = useRef<HTMLElement>(null);
  const parentLevel = useContext(DrawerContext);
  const currentLevel = level !== undefined ? level : parentLevel + 1;
  const baseZIndex = 9999;
  const zIndex = baseZIndex + currentLevel * 100;

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && isOpen && !busy && !document.querySelector("dialog:modal")) {
        const drawers = Array.from(document.querySelectorAll<HTMLElement>(".drawer-panel.open"));
        const topDrawer = drawers.reduce<HTMLElement | undefined>((top, panel) =>
          !top || Number(panel.style.zIndex) >= Number(top.style.zIndex) ? panel : top, undefined);
        if (topDrawer === panelRef.current) onClose?.();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
    }

    return () => {
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, onClose, busy]);

  const { translate } = useUiLanguage();
  if (!isOpen) {
    return null;
  }

  return (
    <DrawerContext.Provider value={currentLevel}>
      <div
        className={cx("drawer-overlay", {
          open: isOpen,
        })}
        style={{ zIndex }}
      >
        <div
          className="drawer-backdrop"
          onClick={backdropClickable && !busy ? onClose : undefined}
          role="presentation"
          style={{
            zIndex: zIndex,
          }}
        />

        <aside
          ref={panelRef}
          className={cx("drawer-panel", {
            open: isOpen,
            [`drawer-panel--${position}`]: position,
            "drawer-panel--nested": currentLevel > 0,
          })}
          style={{
            width:
              typeof width === "number"
                ? `${width}px`
                : width,
            zIndex: zIndex + 1,
          }}
          role="dialog"
          aria-modal="true"
          aria-busy={busy || undefined}
          aria-label={title}
        >
          {title && (
            <div className="drawer-header">
              <h3 className="drawer-header__title">{title}</h3>

              {closeButton && onClose && !busy && (
                <button
                  className="drawer-header__close"
                  onClick={onClose}
                  aria-label={translate("Close drawer")}
                  type="button"
                >
                  ✕
                </button>
              )}
            </div>
          )}

          <div className="drawer-content">
            {children}
          </div>

          {footer && (
            <div className="drawer-footer">
              {footer}
            </div>
          )}
        </aside>
      </div>
    </DrawerContext.Provider>
  );
};
