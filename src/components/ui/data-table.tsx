
"use client";

import * as React from "react";
import get from 'lodash/get';

import { LoadingSpinner } from "./loading-spinner";
import { EmptyState } from "./empty-state";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { cn } from "@/lib/utils";
import { LucideIcon } from "@/components/ui/lucide-icon";
import { Paginator } from "@/components/ui/paginator";

// Define a more complete CellContext
export interface CellContext<TData> {
  row: TData;
  table: {
    getRowModel: () => { rows: { original: TData }[] };
    getRowCount: () => number;
  };
}

export interface ColumnDef<TData> {
  accessorKey: keyof TData | string;
  header: React.ReactNode;
  cell?: (_context: CellContext<TData>) => React.ReactNode;
  enableSorting?: boolean;
  className?: string;
}

export interface Column<_TData> {
  id: string;
  isSorted: boolean;
  isSortedDesc: boolean;
  toggleSorting: (_isDescending: boolean) => void;
}

export interface SortDescriptor {
  column: string;
  direction: "asc" | "desc";
}

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  isLoading: boolean;
  sortDescriptor: SortDescriptor;
  onSortChange: (_sortDescriptor: SortDescriptor) => void;
  pagination: {
    currentPage: number;
    totalPages: number;
    pageSize: number; // Changed to required
    onPageChange: (_page: number) => void;
    onPageSizeChange: (_size: number) => void;
  };
  emptyState?: React.ReactNode;
}

export function DataTable<TData>({
  columns,
  data,
  isLoading,
  sortDescriptor,
  onSortChange,
  pagination,
  emptyState = <EmptyState title="No Results Found" message="There is no data to display for the current selection." mainIcon="SearchX" />,
}: DataTableProps<TData>) {

  const { currentPage, totalPages, pageSize, onPageChange, onPageSizeChange } = pagination;

  // Define page size options
  const pageSizeOptions = React.useMemo(() => {
    const sizes = new Set([10, 20, 50]);
    return Array.from(sizes)
      .sort((a, b) => a - b)
      .map(size => ({
        value: String(size),
        label: String(size)
      }));
  }, []);

  // If pageSize is 0, use the first option from page size options
  React.useEffect(() => {
    if (pageSize === 0 && pageSizeOptions.length > 0) {
      const firstOption = Number(pageSizeOptions[0].value);
      onPageSizeChange(firstOption);
    }
  }, [pageSize, pageSizeOptions, onPageSizeChange]);

  // Use effective page size (default to first option if 0)
  const effectivePageSize = pageSize === 0 && pageSizeOptions.length > 0
    ? Number(pageSizeOptions[0].value)
    : pageSize;

  const tableObject = React.useMemo(() => ({
    getRowModel: () => ({ rows: data.map(row => ({ original: row })) }),
    getRowCount: () => data.length,
  }), [data]);

  return (
    <>
      <div className="w-full overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => {
                const isSorted = sortDescriptor.column === column.accessorKey;
                const direction = isSorted ? sortDescriptor.direction : "desc";
                const handleSort = () => {
                  onSortChange({
                    column: String(column.accessorKey),
                    direction: isSorted && direction === "desc" ? "asc" : "desc",
                  });
                };

                return (
                  <TableHead key={String(column.accessorKey)} className={cn("p-0", column.className)}>
                    {column.enableSorting ? (
                      <Button variant="ghost" onClick={handleSort} className="w-full justify-start font-medium px-4 hover:bg-muted hover:text-foreground">
                        {column.header as React.ReactNode}
                        <LucideIcon name="ArrowUpDown" className={cn("ml-2 h-4 w-4 text-muted-foreground", isSorted ? "text-foreground" : "")} />
                      </Button>
                    ) : (
                      <div className="h-12 px-4 text-left align-middle font-medium text-muted-foreground flex items-center">
                        {column.header as React.ReactNode}
                      </div>
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-48 text-center">
                  <LoadingSpinner message="Loading data..." />
                </TableCell>
              </TableRow>
            ) : data.length > 0 ? (
              data.map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                  {columns.map((column, colIndex) => {
                    let cellContent;
                    if (column.cell) {
                      cellContent = column.cell({ row, table: tableObject } as CellContext<TData>);
                    } else {
                      const value = get(row, column.accessorKey as string);
                      cellContent = value !== null && value !== undefined ? String(value) : "";
                    }
                    return (
                      <TableCell key={`${rowIndex}-${colIndex}`} className={column.className}>
                        {cellContent}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="py-10">
                  {emptyState}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-col-reverse items-center justify-between gap-4 py-4 sm:flex-row">
        <div className="flex items-center space-x-2">
          <p className="text-sm font-medium text-muted-foreground">Rows per page</p>
          <Combobox
            key={`page-size-${effectivePageSize}`}
            value={String(effectivePageSize)}
            onChange={(value) => onPageSizeChange(Number(value))}
            options={pageSizeOptions}
            className="h-8 w-[70px]"
            hideSearch={true}
            placeholder=""
          />
        </div>
        <div className="flex flex-col-reverse items-center gap-4 sm:flex-row sm:space-x-4">
          <div className="flex w-[100px] items-center justify-center text-sm font-medium text-muted-foreground">
            Page {totalPages > 0 ? currentPage : 0} of {totalPages}
          </div>
          <Paginator
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        </div>
      </div>
    </>
  );
}
