import type { ReactNode } from 'react';

export interface DataTableColumn<T> {
  label: string;
  render: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T extends { id: number | string }> {
  rows: T[];
  columns: DataTableColumn<T>[];
  emptyMessage: string;
}

export default function DataTable<T extends { id: number | string }>({
  rows,
  columns,
  emptyMessage,
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left">
        <thead>
          <tr className="border-b border-slate-100">
            {columns.map((column) => (
              <th
                key={column.label}
                className={`px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-slate-500 ${column.className || ''}`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.id} className="transition-colors hover:bg-slate-50/80">
              {columns.map((column) => (
                <td key={column.label} className={`px-5 py-4 text-sm ${column.className || ''}`}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td
                colSpan={columns.length}
                className="px-5 py-10 text-center text-sm text-slate-500"
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
