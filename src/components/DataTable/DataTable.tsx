import { useUiLanguage } from "../UiLanguage";
import type { ComponentProps } from "react";
import { ActionMenu, type MenuAction } from "../ActionMenu/ActionMenu";
import { addWallet, deleteIcon, edit } from "../../assets/icons/icon";
import { useMemo, useState } from "react";
import cx from "classnames";
import { TColumn, TDataTable } from "../../types/type";
import { useGetDevice } from "../../hooks/useGetDevice";
import { Image } from "../Image/Image";
import TableHeader from "./TableHeader";
import TableBody from "./TableBody";
import Pagination from "./Pagination";
import { sortingAsc, sortingDes } from "../../assets/icons/icon";
import "./data-table.scss";

const getSortedData = <T,>(
  data: T[],
  sortConfig: { key: keyof T | null; direction: "asc" | "desc" },
): T[] => {
  if (!sortConfig.key) return data;
  return [...data].sort((a, b) => {
    const aVal = a[sortConfig.key as keyof T];
    const bVal = b[sortConfig.key as keyof T];
    if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
    if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });
};

const getPaginatedData = <T,>(
  data: T[],
  currentPage: number,
  rowsPerPage: number,
): T[] =>
  data?.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

const getColumnMaxWidth = <T,>(
  column: TColumn<T>,
  device: "mobile" | "tablet" | "desktop",
) => {
  if (
    typeof column.maxWidth === "string" ||
    typeof column.maxWidth === "number" ||
    !column.maxWidth
  ) {
    return column.maxWidth;
  }

  return (
    column.maxWidth[device] ??
    column.maxWidth.desktop ??
    column.maxWidth.tablet ??
    column.maxWidth.mobile
  );
};

const BasicDataTable = <T extends Record<string, any>>({
  data,
  columns,
  rowsPerPage = 5,
  isSorting = false,
  isPagination = false,
  isAction = false,
  paginationPlacement,
  sortingAscIcon = sortingAsc,
  sortingDesIcon = sortingDes,
  onAction,
  onEdit,
  onDelete,
  isOuterBorderLess,
  isHrBorderLess,
  isTHeadTransparent,
  isMoreBtn,
  iconSize = "18",
  isSlimTable = false,
}: TDataTable<T & { [K in keyof T]: T[K] }>) => {
  const { translate } = useUiLanguage();
  const [sortConfig, setSortConfig] = useState<{
    key: keyof T | null;
    direction: "asc" | "desc";
  }>({ key: null, direction: "asc" });
  const [requestedPage, setCurrentPage] = useState(1);
  const [selectedSize, setSelectedSize] = useState(rowsPerPage);
  const pageSize = isPagination ? selectedSize : rowsPerPage;
  const currentPage = Math.min(requestedPage, Math.max(1, Math.ceil(data.length / pageSize)));
  const devise = useGetDevice();

  const resolvedColumns = useMemo(
    () =>
      columns.map((column) => ({
        ...column,
        maxWidth: getColumnMaxWidth(column, devise),
      })),
    [columns, devise],
  );

  const sortedData = useMemo(
    () => getSortedData(data, sortConfig),
    [data, sortConfig],
  );

  const paginatedData = useMemo(
    () => getPaginatedData(sortedData, currentPage, pageSize),
    [sortedData, currentPage, pageSize],
  );



  const requestSort = (key: keyof T | null) => {
    let direction: "asc" | "desc" = "asc";
    const shouldToggleDesc =
      sortConfig.key === key && sortConfig.direction === "asc";
    if (shouldToggleDesc) {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const checkIsSorting = (key: keyof T) => {
    const isAsc = sortConfig.key === key && sortConfig.direction === "asc";
    const iconSrc = isAsc ? sortingAscIcon : sortingDesIcon;
    const altText = isAsc ? "Sort descending" : "Sort ascending";
    return (
      <Image
        src={iconSrc as unknown as string}
        alt={altText}
        width="16"
        height="16"
        className="sort-icon"
        onClick={() => requestSort(key)}
      />
    );
  };

  return (
    <>
      <div className="table-wrapper">
        <table
          className={cx("table", {
            "outer-border-less": isOuterBorderLess,
            "hr-border-less": isHrBorderLess,
            "is-thead-transparent": isTHeadTransparent,
            "is-slim": isSlimTable,
          })}
          cellPadding={10}
          cellSpacing={0}
        >
          <TableHeader
            columns={resolvedColumns}
            isSorting={isSorting}
            isAction={isAction}
            checkIsSorting={checkIsSorting}
          />
          <TableBody
            paginatedData={paginatedData}
            columns={resolvedColumns}
            isAction={isAction}
            onAction={onAction}
            onEdit={onEdit}
            onDelete={onDelete}
            isMoreBtn={isMoreBtn}
            iconSize={iconSize}
          />
        </table>
        {paginatedData?.length === 0 && (
          <div className="no-records">{translate("No Records")}</div>
        )}
      </div>
      {isPagination && (
        <Pagination
          currentPage={currentPage}
          totalRecords={data.length}
          pageSize={pageSize}
          pageSizes={[rowsPerPage, 20, 50, 100]}
          onPageChange={setCurrentPage}
          onPageSizeChange={size => { setSelectedSize(size); setCurrentPage(1); }}
          paginationPlacement={
            devise === "mobile" ? "center" : (paginationPlacement ?? "right")
          }
        />
      )}
    </>
  );
};

type Row = object;
export type DataTableProps<T extends Row> = ComponentProps<typeof BasicDataTable<T>> & {
  rowActionMenu?: boolean;
  onViewDetails?: (row: T) => void;
  canEditRow?: (row: T) => boolean;
  canDeleteRow?: (row: T) => boolean;
  deleteLabel?: string;
  editLabel?: (row: T) => string;
};

export const DataTable = <T extends Row,>({
  rowActionMenu,
  onViewDetails,
  canEditRow,
  canDeleteRow,
  deleteLabel = "Delete",
  editLabel,
  ...props
}: DataTableProps<T>) => {
  const { translate } = useUiLanguage();
  const { columns, isAction, onAction, onEdit, onDelete } = props;
  const viewDetails = onViewDetails ?? onAction;
  const useMenu = rowActionMenu ?? Boolean(onViewDetails || canEditRow || canDeleteRow || editLabel);
  if (!useMenu || !isAction || !(viewDetails || onEdit || onDelete)) {
    return <BasicDataTable<T> {...props} />;
  }

  const actionColumn: DataTableProps<T>["columns"][number] = {
    key: "__table_actions" as keyof T,
    label: "Actions",
    maxWidth: 78,
    selector: (_, row) => {
      if (!row) return null;
      const actions: MenuAction[] = [];
      if (viewDetails) actions.push({ label: "View details", icon: addWallet, run: () => viewDetails(row) });
      if (onEdit && (!canEditRow || canEditRow(row))) {
        actions.push({ label: editLabel?.(row) ?? "Edit", icon: edit, run: () => onEdit(row) });
      }
      if (onDelete && (!canDeleteRow || canDeleteRow(row))) {
        actions.push({ label: deleteLabel, icon: deleteIcon, run: () => onDelete(row), destructive: true });
      }
      if (!actions.length) return <span aria-label={translate("No available actions")}>—</span>;
      const { name, customer_code, id } = row as { name?: string; customer_code?: string; id?: number };
      const rowLabel = String(name ?? customer_code ?? id ?? "");
      return <ActionMenu name={rowLabel} actions={actions} />;
    },
  };

  return (
    <div className="table-with-row-actions">
      <BasicDataTable<T>
        {...props}
        isAction={false}
        onEdit={canEditRow || editLabel ? undefined : onEdit}
        columns={[...columns, actionColumn]}
      />
    </div>
  );
};
