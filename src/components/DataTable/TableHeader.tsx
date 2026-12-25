import { useUiLanguage } from "../UiLanguage";
import { Key } from "react";
import cx from "classnames";
import { TTableHeaderProps } from "../../types/type";

const TableHeader = <T,>({
  columns,
  isSorting,
  isAction,
  checkIsSorting,
}: TTableHeaderProps<T>) => {
  const { translate } = useUiLanguage();
  return (
    <thead>
      <tr>
        {columns.map((col) => {
          const cellMaxWidth =
            typeof col.maxWidth === "string" || typeof col.maxWidth === "number"
              ? col.maxWidth
              : undefined;

          return (
            <th
              key={col.key as Key}
              data-align={col.align}
              style={cellMaxWidth ? { maxWidth: cellMaxWidth, width: cellMaxWidth } : undefined}
            >
              <div className={cx({ sorting: isSorting })}>
                <span>{translate(col.label)}</span>
                {isSorting && checkIsSorting(col.key)}
              </div>
            </th>
          );
        })}
        {isAction && <th>{translate("Action")}</th>}
      </tr>
    </thead>
  );
};

export default TableHeader;
