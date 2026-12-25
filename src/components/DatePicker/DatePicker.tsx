import { useUiLanguage } from "../UiLanguage";
import { useId, useLayoutEffect, useRef, useState } from "react";
import moment from "moment-timezone";
import type { FieldSize } from "../../types/type";
import { Input } from "../Input/Input";
import "./date-picker.scss";

const displayFormat = "DD/MM/YYYY";
const parseDate = (value: string | Date | null | undefined, timeZone: string) => value instanceof Date
  ? moment.tz(value, timeZone)
  : value ? moment.tz(value, [displayFormat, moment.ISO_8601], true, timeZone) : moment.invalid();

const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export const DatePicker = ({
  inputId,
  label,
  editable = false,
  coreInput = false,
  size = "md",
  outputFormat = displayFormat,
  timeZone = "UTC",
  required = false,
  min,
  max,
  value,
  onChange,
  onClear,
  error,
}: {
  inputId: string;
  label: string;
  editable?: boolean;
  coreInput?: boolean;
  size?: FieldSize;
  outputFormat?: string;
  timeZone?: string;
  required?: boolean;
  min?: string | Date;
  max?: string | Date;
  value?: string | Date | null;
  onChange: (value: string) => void;
  onClear?: () => void;
  error?: string;
}) => {
  const { locale, translate } = useUiLanguage();
  const calendarId = useId();
  const field = useRef<HTMLDivElement>(null);
  const selected = parseDate(value, timeZone);
  const today = moment.tz(timeZone);
  const minDate = parseDate(min, timeZone);
  const maxDate = parseDate(max, timeZone);
  const panel = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [month, setMonth] = useState(() => (selected.isValid() ? selected : today).clone().startOf("month"));

  const openCalendar = () => {
    setMonth((selected.isValid() ? selected : today).clone().startOf("month"));
    setIsOpen(true);
  };

  const closeCalendar = () => {
    field.current?.querySelector("input")?.focus();
    setIsOpen(false);
  };

  useLayoutEffect(() => {
    if (!coreInput) return;
    const input = field.current?.querySelector("input");
    if (input) {
      input.readOnly = !editable;
      input.setAttribute("aria-expanded", String(isOpen));
      if (isOpen) input.setAttribute("aria-controls", calendarId);
      else input.removeAttribute("aria-controls");
    }
  }, [calendarId, coreInput, editable, isOpen]);

  const minMonth = minDate.clone().startOf("month");
  const maxMonth = maxDate.clone().startOf("month");
  const moveCalendar = (direction: -1 | 1, unit: "month" | "year") => {
    const next = month.clone().add(direction, unit);
    const limit = direction === 1 ? maxMonth : minMonth;
    const beyondLimit = limit.isValid() && (direction === 1 ? next.isAfter(limit) : next.isBefore(limit));
    const destination = beyondLimit ? limit : next;
    // Disabling a focused arrow triggers blur and closes the calendar.
    if (limit.isValid() && destination.isSame(limit, unit)) {
      panel.current?.focus({ preventScroll: true });
    }
    setMonth(destination);
  };

  useLayoutEffect(() => {
    if (!isOpen || !field.current || !panel.current) return;
    const updatePosition = () => {
      if (!field.current || !panel.current) return;
      const { left } = field.current.getBoundingClientRect();
      const available = window.innerWidth - left - 12;
      panel.current.style.left = `${Math.min(0, available - panel.current.offsetWidth)}px`;
    };
    updatePosition();
    panel.current.focus({ preventScroll: true });
    window.addEventListener("resize", updatePosition);
    return () => window.removeEventListener("resize", updatePosition);
  }, [isOpen]);

  return (
    <div
      ref={field}
      className="app-date-picker"
      data-size={size}
      onClick={(event) => {
        if (!isOpen && event.target instanceof HTMLElement &&
            (event.target instanceof HTMLInputElement || event.target.matches(".input-field__input-wrapper"))) {
          openCalendar();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
      onKeyDown={(event) => {
        if (isOpen && event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          closeCalendar();
        }
        if (!isOpen && event.target instanceof HTMLInputElement &&
          (event.key === "ArrowDown" || (event.key === "Enter" && !editable))) {
          event.preventDefault();
          openCalendar();
        }
      }}
    >
      {editable || coreInput ? (
        <Input
          size={size}
          onClear={onClear && !required ? () => { setIsOpen(false); onClear(); } : undefined}
          name={inputId}
          inputId={inputId}
          value={editable && typeof value === "string" ? value : selected.isValid() ? selected.format(displayFormat) : ""}
          onChange={(date) => { if (editable) onChange(String(date ?? "")); }}
          placeholder={label}
          error={error}
          maxLength={10}
          isRequired={required}
        />
      ) : (
        <div className="app-date-field">
          <label htmlFor={inputId}>{label}{required ? " *" : ""}</label>
          <input id={inputId} value={selected.isValid() ? selected.format(displayFormat) : ""}
            readOnly aria-expanded={isOpen} aria-controls={isOpen ? calendarId : undefined}
            aria-invalid={Boolean(error)} aria-describedby={error ? `${inputId}-error` : undefined}
          />
          {error && <span id={`${inputId}-error`} role="alert">{error}</span>}
        </div>
      )}

      {isOpen && (
        <div ref={panel} id={calendarId} className="app-calendar" tabIndex={-1} aria-label={translate("{label} calendar").replace("{label}", () => label)} role="group">
          <div className="app-calendar-heading">
            <button type="button" aria-label={translate("Previous year")} disabled={minDate.isValid() && month.year() <= minDate.year()} onClick={() => moveCalendar(-1, "year")}>«</button>
            <button type="button" aria-label={translate("Previous month")} disabled={minDate.isValid() && !month.isAfter(minDate, "month")} onClick={() => moveCalendar(-1, "month")}>‹</button>
            <strong aria-live="polite">{new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone }).format(month.toDate())}</strong>
            <button type="button" aria-label={translate("Next month")} disabled={maxDate.isValid() && !month.isBefore(maxDate, "month")} onClick={() => moveCalendar(1, "month")}>›</button>
            <button type="button" aria-label={translate("Next year")} disabled={maxDate.isValid() && month.year() >= maxDate.year()} onClick={() => moveCalendar(1, "year")}>»</button>
          </div>
          <div className="app-calendar-grid">
            {weekdays.map((day) => <span key={day} aria-hidden="true">{translate(day)}</span>)}
            {Array.from({ length: month.daysInMonth() }, (_, index) => {
              const date = month.clone().date(index + 1);
              return (
                <button
                  key={index}
                  type="button"
                  style={index === 0 ? { gridColumnStart: month.day() + 1 } : undefined}
                  aria-label={new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone }).format(date.toDate())}
                  aria-current={date.isSame(today, "day") ? "date" : undefined}
                  aria-pressed={date.isSame(selected, "day")}
                  disabled={(minDate.isValid() && date.isBefore(minDate, "day")) ||
                    (maxDate.isValid() && date.isAfter(maxDate, "day"))}
                  onClick={() => {
                    onChange(date.format(outputFormat));
                    closeCalendar();
                  }}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
          <div className="app-calendar-footer">
            <button type="button" onClick={() => {
              onChange("");
              closeCalendar();
            }}>Clear</button>
            <button type="button" onClick={closeCalendar}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

