import { FieldAction } from "../FieldAction";
import { useUiLanguage } from "../UiLanguage";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import moment from "moment-timezone";
import cx from "classnames";
import { TInputField } from "../../types/type";
import RenderCalendar from "./Calender";
import "./input.scss";
import { formatPrice } from "../../helper/helper";
import { formatDateDisplay, toZonedStartOfDay } from "../../helper/date.helper";

const getErrorClass = (error: boolean) => cx("message", { error });
const getLabelClass = (
  floatLabel: boolean,
  error: boolean,
  preFixIcon?: string,
  showLabel?: boolean,
) => {
  const cls = cx({
    "has-value": floatLabel,
    error,
    "has-prefix": preFixIcon,
    "hide-label": !showLabel,
  });
  return cls || undefined
}

const getInputClass = (
  customClass: string | undefined,
  variant: string | undefined,
  borderType: string,
  error: boolean,
  preFixIcon?: string,
  sufFixIcon?: string,
  hideFloating?: boolean,
) => {
  const cls = cx("input-field", customClass, variant, borderType ? borderType : null, {
    error,
    "has-prefix": preFixIcon,
    "has-suffix": sufFixIcon,
    "floating": !hideFloating,
  });
  return cls || undefined
}
  

const handleInputFocus = (
  setIsDateShow: (show: boolean) => void,
  setIsFocused: (focused: boolean) => void,
) => {
  setIsDateShow(true);
  setIsFocused(true);
};

export const Input = <T,>({
  name,
  value,
  onChange,
  message,
  error,
  placeholder,
  inputId = "input",
  borderType = "outlined",
  isRequired,
  customClass,
  preFixIcon,
  sufFixIcon,
  suffixOnClick,
  altName,
  inputType,
  inputMode,
  onBlur,
  isDisabled,
  readOnly,
  maxLength,
  autoComplete = "off",
  variant = "ghost",
  isNumber,
  isCommaSeparate,
  isDecimal,
  timeZone,
  isDatePicker,
  isShowPastDate,
  isTextArea,
  hideFloating: hideLabel,
  rows,
  size = "md",
  onClear,
}: TInputField) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const calendarRef = useRef<HTMLInputElement>(null);
  const errorClass = getErrorClass(!!error);
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = inputType === "password" && !isTextArea;
  const description = [message && `${inputId}-hint`, error && `${inputId}-error`].filter(Boolean).join(" ");

  const hideFloating = hideLabel || size === "xs";
  const search = !isTextArea && (inputType === "search" || /^search/i.test(name));
  const inputClass = getInputClass(
    customClass,
    variant,
    borderType,
    !!error,
    preFixIcon,
    sufFixIcon,
    hideFloating,
  );
  // Date setter
  const today = new Date();
  const calendarTimeZone = timeZone || "UTC";
  const [selectedMonth, setSelectedMonth] = useState(0);
  const [selectedYear, setSelectedYear] = useState(0);
  const [isDateShow, setIsDateShow] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const hasValue =
    value !== null && value !== undefined && String(value).length > 0;
  const showLabel = hideFloating
    ? !hideFloating || (!isFocused && !hasValue)
    : true;
  const labelClass = getLabelClass(
    hasValue || isFocused,
    !!error,
    preFixIcon,
    showLabel,
  );
  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    let inputValue = e.target.value;
    if (isNumber) {
      const num = isCommaSeparate
        ? parseInt(inputValue.replace(/,/g, ""), 10)
        : parseInt(e.target.value, 10);
      inputValue = isNaN(num) ? "" : num.toString();
    } else if (isDecimal) {
      inputValue = e.target.value
        .replace(/[^0-9.]/g, "")
        .replace(/(\..*)\./g, "$1");
    }
    onChange?.(inputValue);
  };

  const { translate } = useUiLanguage();
  const handleDateSelect = (day: number) => {
    const selectedDate = new Date(selectedYear, selectedMonth, day);
    setSelectedDate(selectedDate);
    const formattedDate = formatDateDisplay(selectedDate);
    onChange?.(formattedDate);
    setIsDateShow(false);
  };

  const handleOnBlur = (e: any) => {
    onBlur?.();
    setIsFocused(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const calendarExists = calendarRef.current !== null;
      const inputExists = inputRef.current !== null;

      const clickedOutsideCalendar =
        calendarExists && !calendarRef.current!.contains(event.target as Node);
      const clickedOutsideInput =
        inputExists && !inputRef.current!.contains(event.target as Node);

      // Close datepicker only if clicked outside both calendar and input
      if (clickedOutsideCalendar && clickedOutsideInput) {
        setIsDateShow(false);
      }
    };

    if (isDatePicker) {
      document.addEventListener("click", handleClickOutside);
      return () => {
        document.removeEventListener("click", handleClickOutside);
      };
    }
  }, [isDatePicker]);

  const parsedDate = isDatePicker && typeof value === "string"
    ? moment.tz(value, ["DD/MM/YYYY", moment.ISO_8601], true, calendarTimeZone)
    : null;
  const effectiveSelectedDate = value === undefined
    ? selectedDate
    : parsedDate?.isValid()
      ? new Date(parsedDate.year(), parsedDate.month(), parsedDate.date())
      : null;

  const openCalendar = () => {
    if (!isDatePicker || isDateShow) return;
    const visibleDate = effectiveSelectedDate ?? toZonedStartOfDay(today, calendarTimeZone);
    setSelectedMonth(visibleDate.getMonth());
    setSelectedYear(visibleDate.getFullYear());
    setIsDateShow(true);
  };

  return (
    <span className={inputClass} data-size={size}>
      <span
        className="input-field__input-wrapper"
        onClick={(event) => {
          if (event.target !== event.currentTarget || isDisabled) return;
          (isTextArea ? textAreaRef.current : inputRef.current)?.focus();
        }}
      >
        {preFixIcon && (
          <img
            className="prefix-icon"
            src={preFixIcon}
            alt={altName}
            role="presentation"
          />
        )}
        {sufFixIcon && !search && !(hasValue && onClear) && (
          <img
            className="suffix-icon"
            src={sufFixIcon}
            alt={altName}
            role="presentation"
            onClick={suffixOnClick}
          />
        )}
        {isTextArea ? (
          <textarea
            ref={textAreaRef}
            name={name}
            id={inputId}
            value={value ?? ""}
            required={isRequired}
            aria-required={isRequired}
            aria-invalid={Boolean(error)}
            aria-describedby={description || undefined}
            onChange={handleInputChange}
            onBlur={handleOnBlur}
            onFocus={() => handleInputFocus(setIsDateShow, setIsFocused)}
            autoComplete={autoComplete}
            disabled={isDisabled}
            maxLength={maxLength}
            rows={rows ?? 4}
            readOnly={readOnly}
          />
        ) : (
          <input
            ref={inputRef}
            name={name}
            id={inputId}
            type={isPassword && showPassword ? "text" : inputType}
            inputMode={inputMode}
            spellCheck={isPassword ? false : undefined}
            autoCapitalize={isPassword ? "none" : undefined}
            value={isCommaSeparate ? formatPrice(Number(value)) : (value ?? "")}
            required={isRequired}
            aria-required={isRequired}
            aria-invalid={Boolean(error)}
            aria-describedby={description || undefined}
            onChange={handleInputChange}
            onBlur={handleOnBlur}
            onFocus={() => {
              setIsFocused(true);
              openCalendar();
            }}
            onClick={openCalendar}
            onKeyDown={(event) => {
              if (!isDatePicker) return;
              if (event.key === "Escape" && isDateShow) {
                event.stopPropagation();
                setIsDateShow(false);
              } else if (event.key === "ArrowDown" && !isDateShow) {
                event.preventDefault();
                openCalendar();
              }
            }}
            aria-expanded={isDatePicker ? isDateShow : undefined}
            autoComplete={autoComplete}
            disabled={isDisabled}
            maxLength={maxLength}
            readOnly={isDatePicker || readOnly}
          />
        )}
        {!isDisabled && !readOnly && hasValue && (search || onClear) ? (
          <FieldAction label={translate(placeholder)} onClear={()=>{
            if (onClear) onClear(); else onChange("");
            if (search) inputRef.current?.focus();
          }}/>
        ) : search ? <FieldAction label={placeholder}/> : null}
        {isPassword && !sufFixIcon && (
          <button
            className="input-password-toggle"
            type="button"
            disabled={isDisabled}
            aria-controls={inputId}
            aria-label={translate(showPassword ? "Hide {field}" : "Show {field}").replace("{field}", () => placeholder.toLowerCase())}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
              <circle cx="12" cy="12" r="2.5" />
              {showPassword && <path d="M3 3 21 21" />}
            </svg>
          </button>
        )}
        <label className={labelClass} htmlFor={inputId}>
          {placeholder}
          {isRequired && "*"}
        </label>
      </span>
      {isDatePicker && isDateShow && (
        <div ref={calendarRef}>
          <RenderCalendar
            today={today}
            timeZone={calendarTimeZone}
            isShowPastDate={isShowPastDate}
            setSelectedMonth={setSelectedMonth}
            setSelectedYear={setSelectedYear}
            selectedMonth={selectedMonth}
            selectedYear={selectedYear}
            selectedDate={effectiveSelectedDate}
            handleDateSelect={handleDateSelect}
            setIsDateShow={setIsDateShow}
          />
        </div>
      )}
      {message && <span className="message" id={`${inputId}-hint`}>{message}</span>}
      {error && <span className={errorClass} id={`${inputId}-error`}>{error}</span>}
    </span>
  );
};
