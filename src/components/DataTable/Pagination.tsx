import { useId } from "react";
import { useUiLanguage } from "../UiLanguage";
import { Select } from "../Select/Select";
import "./pagination.scss";

export type PaginationProps = {
  currentPage: number;
  totalRecords: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  pageSizes?: number[];
  disabled?: boolean;
  paginationPlacement?: "left" | "right" | "center";
};

export default function Pagination({
  currentPage, totalRecords, pageSize, onPageChange, onPageSizeChange,
  pageSizes = [20, 50, 100], disabled, paginationPlacement = "right",
}: PaginationProps) {
  const { translate: t } = useUiLanguage();
  const id = useId();
  const sizes = Array.from(new Set([...pageSizes, pageSize])).sort((a,b) => a-b);
  if (totalRecords <= sizes[0]) return null;
  const pages = Math.ceil(totalRecords / pageSize);
  const page = Math.min(pages, Math.max(1, currentPage));
  const start = Math.max(1, Math.min(page-1, pages-2));
  const numbers = Array.from(new Set([1, ...Array.from({length:Math.min(pages,3)}, (_,i)=>start+i), pages]));
  const options = sizes.map(size => ({id:size,label:String(size)}));
  return <nav className={`ui-pager ${paginationPlacement}`} aria-label={t("Pagination")}>
    <div className="ui-pager-size">
      <label htmlFor={id}>{t("Records per page")}</label>
      <Select size="xs" inputId={id} options={options} value={options.find(o=>o.id===pageSize)}
        placeholder={t("Records per page")} hideFloating isDisabled={disabled}
        onSelect={option=>{if(Number(option.id)!==pageSize) onPageSizeChange(Number(option.id));}} />
    </div>
    <span className="ui-pager-range">{(page-1)*pageSize+1}–{Math.min(page*pageSize,totalRecords)} / {totalRecords}</span>
    {pages>1 && <>
      <div className="ui-pager-pages">
        <button type="button" disabled={disabled || page===1} aria-label={t("Previous")} onClick={()=>onPageChange(page-1)}>‹</button>
        {numbers.map((n,i)=><span key={n}>
          {i>0 && n-numbers[i-1]>1 && <span aria-hidden="true">…</span>}
          <button type="button" disabled={disabled} aria-current={page===n?"page":undefined} onClick={()=>onPageChange(n)}>{n}</button>
        </span>)}
        <button type="button" disabled={disabled || page===pages} aria-label={t("Next")} onClick={()=>onPageChange(page+1)}>›</button>
      </div>
    </>}
  </nav>;
}
