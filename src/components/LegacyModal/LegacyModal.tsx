import { useUiLanguage } from "../UiLanguage";
import { Drawer } from "../Drawer/Drawer";
import type { ReactNode } from "react";
import { Button } from "../Button/Button";

export const LegacyModal = ({
  id,
  title,
  isModal,
  actionMode,
  onClick,
  onClose,
  isLoading,
  maxWidth = "450",
  children,
}: {
  id?: string;
  title?: string;
  isModal: boolean;
  actionMode?: string;
  onClick?: () => void;
  onClose?: () => void;
  isLoading?: boolean;
  maxWidth?: string;
  isStickyHeader?: boolean;
  isRightSide?: boolean;
  customClass?: string;
  children?: ReactNode;
}) => {
  const width = Number(maxWidth) || 450;

  const { translate } = useUiLanguage();
  return (
    <Drawer
      title={title}
      isOpen={isModal}
      onClose={() => onClose?.()}
      width={width}
      busy={isLoading}
      footer={
        <>
          <Button
            id={`${id ?? "legacy"}-cancel`}
            label={translate("Cancel")}
            isDisabled={isLoading}
            variant="secondary"
            onClick={() => onClose?.()}
          />
          {onClick && (
            <Button
              id={`${id ?? "legacy"}-save`}
              label={translate(actionMode || "Save")}
              variant="primary"
              onClick={onClick}
              isLoading={isLoading}
              isDisabled={isLoading}
            />
          )}
        </>
      }
    >
      {children}
    </Drawer>
  );
};

