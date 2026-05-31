import { useEffect, useMemo, useRef, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  type ColumnDef,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table';
import { ChevronDown, ChevronUp, ChevronsUpDown, EyeOff, Loader2, RefreshCcw, Search } from 'lucide-react';
import { Button } from './Button';
import { Select } from './Select';
import { PAGE_SIZE_OPTIONS } from '../../utils/constants';
import { Input } from './Input';
import { ImportDataModal } from '../common/ImportDataModal';
import { ImportButton } from '../common/ImportButton';
import { ExportButton } from '../common/ExportButton';
import { DownloadTemplateButton } from '../common/DownloadTemplateButton';
import type { ImportColumn } from '../../utils/importParser';

interface DataTableProps<TData extends object, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  pageCount?: number;
  pageIndex?: number;
  pageSize?: number;
  onPaginationChange?: (pageIndex: number, pageSize: number) => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onRefresh?: () => void;
  exportModuleName?: string;
  exportColumns?: { key: keyof TData; label: string }[];
  importColumns?: ImportColumn[];
  onImport?: (rows: Record<string, string>[]) => Promise<void> | void;
}

export function DataTable<TData extends object, TValue>({
  columns,
  data,
  isLoading,
  pageCount = -1,
  pageIndex = 0,
  pageSize = 20,
  onPaginationChange,
  searchValue,
  onSearchChange,
  onRefresh,
  exportModuleName,
  exportColumns,
  importColumns,
  onImport,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isColumnMenuOpen, setIsColumnMenuOpen] = useState(false);
  const columnMenuRef = useRef<HTMLDivElement>(null);

  const isServerSide = onPaginationChange !== undefined;
  const enabledExportColumns = useMemo(() => exportColumns ?? [], [exportColumns]);

  useEffect(() => {
    if (!isColumnMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!columnMenuRef.current?.contains(event.target as Node)) {
        setIsColumnMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsColumnMenuOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isColumnMenuOpen]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    manualPagination: isServerSide,
    pageCount: isServerSide ? pageCount : undefined,
    state: {
      sorting,
      columnVisibility,
      ...(isServerSide ? { pagination: { pageIndex, pageSize } } : {}),
    },
  });

  return (
    <div className="w-full flex flex-col bg-white border border-slate-200 rounded-xl shadow-sm">
      {(onSearchChange || onRefresh || exportModuleName || importColumns) && (
        <div className="flex flex-col gap-3 border-b border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            {onSearchChange && (
              <Input
                className="min-w-64 max-w-sm"
                placeholder="Tìm kiếm dữ liệu..."
                value={searchValue ?? ''}
                leftIcon={<Search size={18} />}
                onChange={(event) => onSearchChange(event.target.value)}
              />
            )}
            {onRefresh && (
              <Button variant="outline" leftIcon={<RefreshCcw size={16} />} onClick={onRefresh}>
                Làm mới
              </Button>
            )}
            <div className="relative" ref={columnMenuRef}>
              <Button
                variant="outline"
                leftIcon={<EyeOff size={16} />}
                onClick={() => setIsColumnMenuOpen((open) => !open)}
                aria-expanded={isColumnMenuOpen}
                aria-haspopup="menu"
              >
                Cột hiển thị
              </Button>
              {isColumnMenuOpen && (
              <div className="absolute left-0 top-full z-50 mt-2 max-h-80 w-64 overflow-y-auto rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
                {table.getAllLeafColumns().filter((column) => column.id !== 'actions').map((column) => (
                  <label key={column.id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={column.getIsVisible()}
                      onChange={column.getToggleVisibilityHandler()}
                      onClick={(event) => event.stopPropagation()}
                    />
                    {String(column.columnDef.header ?? column.id)}
                  </label>
                ))}
              </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {exportModuleName && enabledExportColumns.length > 0 && (
              <>
                <ExportButton data={data} columns={enabledExportColumns} moduleName={exportModuleName} type="xlsx" />
                <ExportButton data={data} columns={enabledExportColumns} moduleName={exportModuleName} type="csv" />
              </>
            )}
            {exportModuleName && importColumns && (
              <>
                <ImportButton onClick={() => setIsImportOpen(true)} />
                <DownloadTemplateButton moduleName={exportModuleName} columns={importColumns} />
              </>
            )}
          </div>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-max">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="table-header group"
                    style={{ width: header.getSize() !== 150 ? header.getSize() : 'auto' }}
                  >
                    {header.isPlaceholder ? null : (
                      <div
                        {...{
                          className: header.column.getCanSort() ? 'cursor-pointer select-none flex items-center gap-1' : '',
                          onClick: header.column.getToggleSortingHandler(),
                        }}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {{
                          asc: <ChevronUp size={14} className="text-blue-600" />,
                          desc: <ChevronDown size={14} className="text-blue-600" />,
                        }[header.column.getIsSorted() as string] ?? (
                          header.column.getCanSort() ? (
                            <ChevronsUpDown size={14} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                          ) : null
                        )}
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={columns.length} className="h-48 text-center">
                  <div className="flex flex-col items-center justify-center text-slate-500">
                    <Loader2 className="h-8 w-8 animate-spin mb-2 text-blue-600" />
                    <p>Đang tải dữ liệu...</p>
                  </div>
                </td>
              </tr>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="table-row">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="table-cell">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="h-48 text-center text-slate-500">
                  Không tìm thấy dữ liệu.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {exportModuleName && importColumns && (
        <ImportDataModal
          isOpen={isImportOpen}
          onClose={() => setIsImportOpen(false)}
          moduleName={exportModuleName}
          columns={importColumns}
          onConfirm={onImport}
        />
      )}

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-slate-50">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <span>Hiển thị</span>
          <Select
            className="w-20 py-1"
            options={PAGE_SIZE_OPTIONS.map((size) => ({ label: String(size), value: size }))}
            value={isServerSide ? pageSize : table.getState().pagination.pageSize}
            onChange={(e) => {
              const newSize = Number(e.target.value);
              if (isServerSide) {
                onPaginationChange(0, newSize);
              } else {
                table.setPageSize(newSize);
              }
            }}
          />
          <span>dòng / trang</span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-600">
            Trang {isServerSide ? pageIndex + 1 : table.getState().pagination.pageIndex + 1} /{' '}
            {table.getPageCount() || 1}
          </span>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => (isServerSide ? onPaginationChange(0, pageSize) : table.setPageIndex(0))}
              disabled={isServerSide ? pageIndex === 0 : !table.getCanPreviousPage()}
            >
              {'<<'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => (isServerSide ? onPaginationChange(pageIndex - 1, pageSize) : table.previousPage())}
              disabled={isServerSide ? pageIndex === 0 : !table.getCanPreviousPage()}
            >
              {'<'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => (isServerSide ? onPaginationChange(pageIndex + 1, pageSize) : table.nextPage())}
              disabled={isServerSide ? pageIndex >= pageCount - 1 : !table.getCanNextPage()}
            >
              {'>'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => (isServerSide ? onPaginationChange(pageCount - 1, pageSize) : table.setPageIndex(table.getPageCount() - 1))}
              disabled={isServerSide ? pageIndex >= pageCount - 1 : !table.getCanNextPage()}
            >
              {'>>'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
