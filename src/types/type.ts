import {
  ChangeEvent,
  Dispatch,
  KeyboardEventHandler,
  MouseEventHandler,
  ReactNode,
  SyntheticEvent,
  SetStateAction,
  ComponentType,
  FocusEvent,
  InputHTMLAttributes
} from "react";

export type TButton = {
  id?: string;
  title?: string;
  link?: string;
  type?: string;
  label?: string;
  variant?: "primary" | "secondary" | "ghost";
  loaderSize?: "sm" | "md" | "lg";
  loaderColor?:
    | "primary"
    | "dark"
    | "grey"
    | "white"
    | "success"
    | "warning"
    | string;
  onClick?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  onKeyDown?: KeyboardEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  customClass?: string;
  isLoading?: boolean;
  isDisabled?: boolean;
  isSmall?: boolean;
  role?: string;
  ariaLabelledBy?: string;
  ariaDescription?: string;
  prefix?: string;
  suffix?: string;
};

export type TButtonClass = {
  prefix?: string | undefined;
  suffix?: string | undefined;
  customClass?: string;
  variant?: string;
  isDisabled?: boolean;
  type?: string;
  isSmall?: boolean;
};

export type TCheckBox = {
  testId?: string;
  type: "checkbox" | "radio" | "switch";
  position?: "left" | "right";
  customClass?: string;
  name?: string;
  label?: string;
  onChecked?: (e: ChangeEvent<HTMLInputElement>) => void;
  isChecked?: boolean;
  selected?: string;
  value?: string;
  isDisabled?: boolean;
  variant?: "secondary" | "ghost";
};

export type TEllipsisLoader = {
  color?: "primary" | "dark" | "grey" | "white" | "success" | "warning";
  size?: "sm" | "md" | "lg";
};

export type FieldSize = "xs" | "sm" | "md" | "lg" | "default" | "large";

export type TInputFields = {
  onClear?: () => void;
  size?: FieldSize;
  name: string;
  value: string | number | null;
  onChange: (
    // e?: ChangeEvent<HTMLInputElement>
    value?: string | number | Date
  ) => void;
  message?: string;
  error?: string;
  placeholder: string;
  inputId: string;
  borderType?: "outlined" | "underlined";
  variant?: "primary" | "ghost";
  isRequired?: boolean;
  customClass?: string;
  preFixIcon?: any;
  sufFixIcon?: any;
  suffixOnClick?: any;
  altName?: string;
  inputType?: "text" | "search" | "number" | "email" | "password" | "tel" | "url" | "date";
  inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
  isSelect?: boolean;
  selectOptions?: any;
  onSelect?: any;
  onBlur?: () => void;
  isDisabled?: boolean;
  readOnly?: boolean;
  maxLength?: number;
  autoComplete?: string;
  isNumber?: boolean;
  isCommaSeparate?: boolean;
  isDecimal?: boolean;
  isDatePicker?: boolean;
  isTextArea?: boolean;
  hideFloating?: boolean;
  rows?: number;
};

export type TInputFieldWithDate = TInputFields & {
  isDatePicker: true;
  isShowPastDate: true
  timeZone: string;
};

type TInputFieldWithoutDate = TInputFields & {
  isDatePicker?: boolean;
  isShowPastDate?: boolean;
  timeZone?: string;
};

export type TInputField = TInputFieldWithDate | TInputFieldWithoutDate;

export type TModal = {
  id?: string;
  title?: string;
  actionMode?: string;
  closeIcon?: string;
  isModal: boolean;
  customClass?: string;
  content?: string | ReactNode;
  children: ReactNode;
  onClick?: () => void;
  onClose?: () => void;
  closeAriaLabel?: string;
  modalAriaLabel?: string;
  maxWidth?: string;
  isStickyHeader?: boolean;
  isRightSide?: boolean;
  isCloseIcon?: boolean;
  isLoading?: boolean;
};

export type TOption = {
  id: string | number;
  label: string;
};

export type TSelect = {
  size?: FieldSize;
  value: any;
  error?: string;
  inputId?: string;
  placeholder: string;
  options: any[];
  onSelect: (option: TOption) => void;
  isRequired?: boolean;
  isMulti?: boolean;
  isSearchable?: boolean;
  isDisabled?: boolean;
  isLoading?: boolean;
  isClearable?: boolean;
  hideFloating?: boolean;
  onClear?: (field: any) => void;
  customClass?: string;
  variant?: "primary" | "ghost";
  noRecordMessage?: string;
  formatOptionLabel?: (label: string) => string;
};

export type TColumn<T> = {
  align?: "left" | "center" | "right";
  key: keyof T;
  label: string;
  selector?: (column: T[keyof T], row?: T) => ReactNode;
  maxWidth?:
    | string
    | number
    | {
        mobile?: string | number;
        tablet?: string | number;
        desktop?: string | number;
      };
};

export type TDataTable<T> = {
  data: T[];
  columns: TColumn<T>[];
  rowsPerPage?: number;
  isSorting?: boolean;
  isPagination?: boolean;
  isAction?: boolean;
  isOuterBorderLess?: boolean;
  isHrBorderLess?: boolean;
  isTHeadTransparent?: boolean;
  isMoreBtn?: boolean;
  iconSize?: string;
  isSlimTable?: boolean;
  onAction?: (data: T) => void;
  onEdit?: (data: T) => void;
  onDelete?: (data: T) => void;
  paginationPlacement?: "left" | "right" | "center";
  sortingAscIcon?: string | ComponentType<React.SVGProps<SVGSVGElement>>;
  sortingDesIcon?: string | ComponentType<React.SVGProps<SVGSVGElement>>;
  bodyHeight?: number;
  isBodyScrollable?: boolean;
  thumbWidth?: number;
};

export type TTableHeaderProps<T> = {
  columns: TColumn<T>[];
  isSorting: boolean;
  isAction: boolean;
  checkIsSorting: (key: keyof T) => ReactNode;
};

export type TTableBodyProps<T> = {
  paginatedData: T[];
  columns: TColumn<T>[];
  isAction: boolean;
  isMoreBtn?: boolean;
  onAction?: (data: T) => void;
  onEdit?: (data: T) => void;
  onDelete?: (data: T) => void;
  iconSize?: string;
};

export type TPaginationProps = {
  currentPage: number;
  totalPages: number;
  setCurrentPage: Dispatch<SetStateAction<number>>;
  paginationPlacement: "left" | "right" | "center";
};

export type TTableActions<T> = {
  onAction?: (data: T) => void;
  onEdit?: (data: T) => void;
  onDelete?: (data: T) => void;
  row: any;
  iconSize?: string;
};

export type TImage = {
  src: string;
  alt?: string;
  width?: string | number;
  height?: string | number;
  className?: string;
  onClick?: MouseEventHandler<HTMLImageElement>;
  onError?: (e: SyntheticEvent<HTMLImageElement, Event>, src: string) => void;
  role?: string;
  isLazy?: boolean;
  fallbackSrc?: string;
  isDisabled?: boolean;
};

export type TPopoverProps = {
  categories: [],
  onClick: (id: number, label: string) => {}
  customClass?: string;
  children?: React.ReactNode;
  content?: React.ReactNode;
  placement?: "top" | "bottom" | "left" | "right";
  isClickClose?: boolean;
};
