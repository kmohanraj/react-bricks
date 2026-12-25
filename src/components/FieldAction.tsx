import { useUiLanguage } from "./UiLanguage";
import "./field-action.scss";

export function FieldAction({label,onClear}: {label:string; onClear?:()=>void}) {
  const {translate}=useUiLanguage();
  if (!onClear) return <svg className="ui-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>
  </svg>;
  return <button type="button" className="ui-field-clear" aria-label={translate("Clear {field}").replace("{field}",()=>label)}
    onClick={event=>{event.stopPropagation();onClear();}}>
    <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
  </button>;
}
