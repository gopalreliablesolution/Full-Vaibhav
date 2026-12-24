'use client';

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { ReactNode, useState } from 'react';
import { EmptyState, SkeletonBlock } from './AdminPrimitives';

export function DataTable<TData extends { _id?: string }>({
  data,
  columns,
  loading = false,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  bulkBar,
  emptyTitle = 'No records yet',
  emptyDescription = 'Create a new item to get started.',
  emptyAction,
  page = 1,
  totalPages = 1,
  onPageChange,
}: {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  loading?: boolean;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  bulkBar?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  page?: number;
  totalPages?: number;
  onPageChange?: (nextPage: number) => void;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (loading) return <SkeletonBlock rows={6} />;
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  const allIds = data.map((d) => String(d._id || '')).filter(Boolean);
  const allSelected = allIds.length > 0 && allIds.every((id) => selectedIds.includes(id));

  return (
    <div className="space-y-3">
      {selectable && selectedIds.length > 0 && bulkBar && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--adm-radius)] border border-[var(--adm-primary)]/30 bg-[var(--adm-primary)]/10 px-4 py-2.5 text-xs">
          <span className="font-semibold text-[var(--adm-text)]">
            {selectedIds.length} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">{bulkBar}</div>
        </div>
      )}

      <div className="overflow-x-auto rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--adm-border)] bg-[var(--adm-surface-2)] text-[var(--adm-muted)]">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {selectable && (
                  <th className="w-10 px-3 py-3">
                    <input
                      type="checkbox"
                      aria-label="Select all"
                      checked={allSelected}
                      onChange={(e) =>
                        onSelectionChange?.(e.target.checked ? allIds : [])
                      }
                    />
                  </th>
                )}
                {hg.headers.map((header) => (
                  <th key={header.id} className="whitespace-nowrap px-4 py-3 font-semibold">
                    {header.isPlaceholder ? null : (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="inline-flex items-center gap-1 hover:text-[var(--adm-text)]"
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getCanSort() && <ArrowUpDown className="h-3 w-3 opacity-50" />}
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => {
              const id = String(row.original._id || '');
              const checked = selectedIds.includes(id);
              return (
                <tr
                  key={row.id}
                  className="border-b border-[var(--adm-border)] last:border-0 hover:bg-[var(--adm-surface-2)]/50"
                >
                  {selectable && (
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        aria-label="Select row"
                        checked={checked}
                        onChange={(e) =>
                          onSelectionChange?.(
                            e.target.checked
                              ? [...selectedIds, id]
                              : selectedIds.filter((x) => x !== id)
                          )
                        }
                      />
                    </td>
                  )}
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3 align-middle text-[var(--adm-text)]">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && onPageChange && (
        <div className="flex items-center justify-end gap-2 text-xs text-[var(--adm-muted)]">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="h-8 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 disabled:opacity-40"
          >
            Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="h-8 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
