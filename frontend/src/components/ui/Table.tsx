import type { ReactNode } from 'react';

export interface TableColumn<T> {
  header: string;
  key: string;
  render: (row: T) => ReactNode;
  width?: string;
}

interface TableProps<T> {
  columns: TableColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
}

export function Table<T>({ columns, rows, getRowId, onRowClick, emptyMessage = 'No records found.' }: TableProps<T>) {
  return (
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr className="border-b border-slate-100 dark:border-ink-700 text-left text-xs text-slate-400">
          {columns.map((col) => (
            <th key={col.key} className="py-2 font-medium" style={{ width: col.width }}>
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && (
          <tr>
            <td colSpan={columns.length} className="py-8 text-center text-slate-400">
              {emptyMessage}
            </td>
          </tr>
        )}
        {rows.map((row) => (
          <tr
            key={getRowId(row)}
            onClick={() => onRowClick?.(row)}
            className={
              onRowClick
                ? 'cursor-pointer border-b border-slate-50 dark:border-ink-700 hover:bg-slate-50 dark:hover:bg-ink-800'
                : 'border-b border-slate-50 dark:border-ink-700'
            }
          >
            {columns.map((col) => (
              <td key={col.key} className="py-2.5 text-ink-900 dark:text-slate-50">
                {col.render(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
