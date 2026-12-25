import { useUiLanguage } from "../UiLanguage";
import { useEffect, useId, useRef, useState } from "react";
import { moreIcon } from "../../assets/icons/icon";
import "./action-menu.scss";

export type MenuAction = {
  label: string;
  icon: string;
  run: () => void;
  destructive?: boolean;
};

export const ActionMenu = ({ name, actions }: { name: string; actions: MenuAction[] }) => {
  const menuId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const positionMenu = () => {
    const trigger = triggerRef.current;
    const menu = menuRef.current;
    if (!trigger || !menu?.matches(":popover-open")) return;

    const anchor = trigger.getBoundingClientRect();
    const { width, height } = menu.getBoundingClientRect();
    const margin = 8;
    const gap = 6;
    const below = anchor.bottom + gap;
    const above = anchor.top - gap - height;
    const top = below + height <= window.innerHeight - margin ? below : above;
    menu.style.top = `${Math.max(margin, Math.min(top, window.innerHeight - height - margin))}px`;
    menu.style.left = `${Math.max(margin, Math.min(anchor.right - width, window.innerWidth - width - margin))}px`;
  };

  useEffect(() => {
    if (!isOpen) return;

    window.addEventListener("resize", positionMenu);
    window.addEventListener("scroll", positionMenu, true);
    return () => {
      window.removeEventListener("resize", positionMenu);
      window.removeEventListener("scroll", positionMenu, true);
    };
  }, [isOpen]);

  const { translate } = useUiLanguage();
  return (
    <>
      <button
        ref={triggerRef}
        className="table-actions-trigger"
        type="button"
        aria-label={name ? translate("Actions for {name}").replace("{name}", () => name) : translate("Row actions")}
        popoverTarget={menuId}
        popoverTargetAction="toggle"
        onClick={(event) => event.stopPropagation()}
      >
        <img src={moreIcon} alt="" />
      </button>
      <div
        id={menuId}
        ref={menuRef}
        popover="auto"
        className="table-actions-popover"
        aria-label={name ? translate("Actions for {name}").replace("{name}", () => name) : translate("Row actions")}
        role="group"
        onToggle={() => {
          setIsOpen(menuRef.current?.matches(":popover-open") ?? false);
          positionMenu();
        }}
        onClick={(event) => event.stopPropagation()}
      >
        {actions.map(({ label, icon, run, destructive }) => (
          <button
            key={translate(label)}
            className={destructive ? "table-action-destructive" : undefined}
            type="button"
            onClick={() => {
              menuRef.current?.hidePopover();
              run();
            }}
          >
            <img src={icon} alt="" />
            {label}
          </button>
        ))}
      </div>
    </>
  );
};

