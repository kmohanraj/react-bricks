import { Key } from "react";
import cx from 'classnames';
import { TTableActions, TTableBodyProps } from "../../types/type";
import { Image } from "../Image/Image";
import { Popover } from "../Popover/Popover";
import * as Icons from "../../assets/icons/icon";

const Actions = <T extends Record<string, any>>({
  onAction,
  onEdit,
  onDelete,
  row,
  iconSize,
}: TTableActions<T>) => {
  return (
    <div className="actions-items">
      {onAction && (
        <Image
          src={Icons.addWallet as unknown as string}
          width={iconSize}
          height={iconSize}
          onClick={() => onAction?.(row)}
        />
      )}
      {onEdit && (
        <Image
          src={Icons.edit as unknown as string}
          width={iconSize}
          height={iconSize}
          onClick={() => onEdit?.(row)}
        />
      )}
      {onDelete && (
        <Image
          src={Icons.deleteIcon as unknown as string}
          width={iconSize}
          height={iconSize}
          onClick={() => onDelete?.(row)}
        />
      )}
    </div>
  );
};

const TableBody = <T extends Record<string, any>>({
  paginatedData,
  columns,
  isAction,
  isMoreBtn,
  onAction,
  onEdit,
  onDelete,
  iconSize,
}: TTableBodyProps<T>) => {
  const hasIdColumn = columns.some((col) => col.key === "id");
  const visibleColumns = columns.filter((col) => col.key !== "id");

  return (
    <tbody>
      {paginatedData?.map((row, idx) => {
        const rowKey = row.id || idx;
        return (
          <tr key={rowKey}>
            {hasIdColumn && <td>{idx + 1}</td>}
            {visibleColumns.map((col) => {
              const cellMaxWidth =
                typeof col.maxWidth === "string" || typeof col.maxWidth === "number"
                  ? col.maxWidth
                  : undefined;

              return (
                <td
                  key={String(col.key)}
                  data-align={col.align}
                  onClick={() => (onAction ? onAction?.(row) : onEdit?.(row))}
                  style={cellMaxWidth ? { maxWidth: cellMaxWidth, width: cellMaxWidth } : undefined}
                  className={cx({
                    "cursor-pointer": onAction || onEdit
                  })}
                >
                  {col?.selector ? col.selector(row[col.key], row) : row[col.key]}
                </td>
              );
            })}
            {isAction && (
              <td className={cx("actions", {
                "cursor-pointer": onAction || onEdit
              })}>
                {isMoreBtn ? (
                  <Popover
                    title={
                      <Image
                        src={Icons.moreIcon as unknown as string}
                        width="24"
                        height="24"
                      />
                    }
                    children={
                      <Actions
                        onAction={onAction}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        row={row}
                        iconSize={iconSize}
                      />
                    }
                    isClickClose
                  />
                ) : (
                  <Actions
                    onAction={onAction}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    row={row}
                    iconSize={iconSize}
                  />
                )}
              </td>
            )}
          </tr>
        );
      })}
    </tbody>
  );
};

export default TableBody;
