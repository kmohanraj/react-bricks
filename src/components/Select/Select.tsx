import { useUiLanguage } from "../UiLanguage";
import {
  ChangeEvent,
  FC,
  useEffect,
  useRef,
  useState,
  KeyboardEvent,
} from "react";
import cx from "classnames";
import { TOption, TSelect } from "../../types/type";
import arrowDown from "../../assets/icons/arrow-down.svg";
import { FieldAction } from "../FieldAction";
import { EllipsisLoader } from "../EllipsisLoader/EllipsisLoader";
import { Image } from "../Image/Image";
import "./select.scss";

export const Select: FC<TSelect> = ({
  value = "",
  error = "",
  inputId,
  placeholder,
  isRequired = false,
  options,
  onSelect,
  isMulti,
  isSearchable,
  isDisabled,
  isLoading,
  isClearable,
  onClear,
  customClass,
  variant = "ghost",
  noRecordMessage,
  formatOptionLabel = (label) => label,
  size = "md",
  hideFloating: hideLabel,
}) => {
  const { translate } = useUiLanguage();
  const initialState = isMulti ? ([] as any) : {};
  const [searchValue, setSearchValue] = useState<string>("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const selectRef = useRef<HTMLDivElement>(null);
  const removeRef = useRef<HTMLDivElement>(null);
  const [selectedValue, setSelectedValue] = useState(initialState);

  const hideFloating = hideLabel || size === "xs";
  const selectClass = cx(
    "select_control",
    variant,
    hideFloating ? "" : "floating",
    { error: error },
    { "is-focused": isMenuOpen },
    { "is-disabled": isDisabled },
    // { floating: hideFloating },
  );
  const selectValueClass = cx(
    "select__values",
    { "is-multi": isMulti },
    { "is-single": !isMulti },
    {
      "has-value":
        (isMulti && selectedValue.length > 0) ||
        Object.keys(selectedValue).length > 0,
    },
  );
  const hasValue =
    !!searchValue ||
    (isMulti && selectedValue?.length > 0) ||
    (!isMulti && Object.keys(selectedValue || {}).length > 0);
  const labelClass = cx(
    {
      "is-focus":
        isMenuOpen &&
        searchValue.length === 0 &&
        Object.keys(selectedValue).length === 0,
    },
    {
      "has-value":
        (isMulti && selectedValue.length > 0) ||
        Object.keys(selectedValue).length > 0 ||
        isMenuOpen,
    },
    {
      "hide-label": hideFloating && hasValue,
    },
  );
  const suffixIConClass = cx("suffix-icon", { "is-open": isMenuOpen });

  const handleOnChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e?.target.value);
    setIsMenuOpen(true);
  };

  useEffect(() => {
    setSelectedValue(value || (isMulti ? [] : {}));
  }, [value, isMulti]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
        setSearchValue("");
      }
    };
    window.addEventListener("click", handler);
    return () => {
      window.removeEventListener("click", handler);
    };
  }, []);

  const canClear = !isDisabled && !isLoading && (isClearable ?? (!!onClear && selectedValue.id !== options[0]?.id)) &&
    (isMulti ? selectedValue.length > 0 : Object.keys(selectedValue).length > 0);
  const clearSelection = () => {
    setIsMenuOpen(false);
    setSearchValue("");
    if (!onClear || isClearable) setSelectedValue(initialState);
    onClear?.(inputId);
    inputRef.current?.focus();
  };
  const handleOnKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !searchValue && !isMulti && !isSearchable && canClear) clearSelection();
  };

  const removeOption = (option: TOption) => {
    return selectedValue.filter((opt: TOption) => opt.label !== option.label);
  };

  const handleOnRemoveItem = (option: TOption) => {
    const newValue = removeOption(option);
    setSelectedValue(newValue);
    onSelect(newValue);
    if (!isMulti) {
      setIsMenuOpen(false);
      setSearchValue("");
    }
  };

  const handleOnSelect = (option: TOption) => {
    let newValue;

    if (isMulti) {
      if (
        selectedValue.findIndex((opt: TOption) => opt.label === option.label) >=
        0
      ) {
        newValue = removeOption(option);
      } else {
        newValue = [...selectedValue, option];
      }
    } else {
      newValue = option;
    }
    setSelectedValue(newValue);
    onSelect(newValue);
    if (!isMulti) {
      setIsMenuOpen(false);
      setSearchValue("");
    }
  };

  const filterOptions = () => {
    if (!searchValue) {
      return options;
    }
    return (
      options &&
      options.filter(
        (option) =>
          formatOptionLabel(option.label).toLocaleLowerCase().indexOf(searchValue.toLocaleLowerCase()) >=
          0,
      )
    );
  };

  const handleOnSelectBox = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
    setIsMenuOpen(isDisabled ? false : true);
  };

  const checkSelectionOption = () => {
    return (
      <>
        {!searchValue && isMulti ? (
          selectedValue &&
          selectedValue?.map((opt: TOption) => (
            <div key={opt.id} className="select__multi__value">
              <div className="select__multi__value__label">{formatOptionLabel(opt.label)}</div>
              <div
                className="select__multi__value__remove"
                ref={removeRef}
                onClick={() => !isDisabled && handleOnRemoveItem(opt)}
              >
                x
              </div>
            </div>
          ))
        ) : (
          <span className="select__value">{formatOptionLabel(selectedValue.label)}</span>
        )}
      </>
    );
  };

  const checkSelectedItem = (option: TOption, index: number) => {
    const isOptionSelected = isMulti && selectedValue && selectedValue.some((opt: TOption) => opt.id === option.id);
    
    // For multi-select: only show unselected options
    // For single-select: show all options
    const shouldShow = isMulti ? !isOptionSelected : true;
    
    if (shouldShow) {
      return (
        <div
          key={index}
          className={`select__option ${
            !isMulti && selectedValue.id === option.id ? "is-selected" : ""
          }`}
          onClick={(e) => { e.stopPropagation(); handleOnSelect(option); }}
        >
          {formatOptionLabel(option.label)}
        </div>
      );
    }
  };

  return (
    <div className={cx("select", customClass)} data-size={size}>
      <div className={selectClass} ref={selectRef} onClick={handleOnSelectBox}>
        <div className={selectValueClass}>
          {checkSelectionOption()}
          <input
            autoCapitalize="none"
            autoComplete="off"
            id={inputId}
            type="text"
            aria-autocomplete="list"
            value={searchValue}
            className="select_input__field"
            onChange={handleOnChange}
            onKeyUp={handleOnKeyDown}
            readOnly={!isSearchable}
            disabled={isDisabled}
            ref={inputRef}
          />
        </div>
        <label htmlFor={inputId} className={labelClass || undefined}>
          {placeholder} {isRequired && "*"}
        </label>

        <div className="right-section">
          {isLoading && (
            <span className="loader">
              <EllipsisLoader size="sm" />
            </span>
          )}
          {canClear ? <FieldAction label={translate(placeholder)} onClear={clearSelection}/> :
            <Image src={arrowDown as never} className={suffixIConClass} role="presentation" alt="Arrow Down" />}
        </div>
      </div>
      {isMenuOpen && (
        <div className="select__menu">
          <div className="select__menu-list">
            {filterOptions().length === 0 ? (
              <div className="no-options">
                {translate(noRecordMessage || "No Records")}
              </div>
            ) : (
              filterOptions()?.map((option: TOption, index: number) =>
                checkSelectedItem(option, index),
              )
            )}
          </div>
        </div>
      )}
      {error && <span className="message">{error}</span>}
    </div>
  );
};
