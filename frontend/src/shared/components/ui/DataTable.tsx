import * as React from "react"
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, Loader2 } from "lucide-react"
import { Button } from "./Button"
import { Input } from "./Input"
import { Skeleton } from "./Skeleton"

export interface ColumnDef<TData> {
  header: string | React.ReactNode
  accessorKey?: keyof TData
  cell?: (info: { row: TData }) => React.ReactNode
}

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[]
  data: TData[]
  isLoading?: boolean
  searchPlaceholder?: string
  onSearch?: (query: string) => void
  onFilterClick?: () => void
  pagination?: {
    pageIndex: number
    pageSize: number
    pageCount: number
    totalRecords: number
    onPageChange: (newPageIndex: number) => void
  }
  emptyState?: React.ReactNode
}

export function DataTable<TData>({
  columns,
  data,
  isLoading = false,
  searchPlaceholder,
  onSearch,
  onFilterClick,
  pagination,
  emptyState,
}: DataTableProps<TData>) {
  return (
    <div className="space-y-4">
      {/* Toolbar */}
      {(onSearch || onFilterClick) && (
        <div className="flex items-center justify-between">
          {onSearch && (
            <div className="relative max-w-sm w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={searchPlaceholder || "Search..."}
                onChange={(e) => onSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          )}
          {onFilterClick && (
            <Button variant="outline" size="sm" onClick={onFilterClick}>
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filters
            </Button>
          )}
        </div>
      )}

      {/* Table Container */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b">
              <tr>
                {columns.map((col, i) => (
                  <th key={i} className="px-4 py-3 whitespace-nowrap">
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {columns.map((_, j) => (
                      <td key={j} className="px-4 py-4">
                        <Skeleton className="h-5 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="h-48 text-center align-middle">
                    {emptyState || (
                      <div className="flex flex-col items-center justify-center text-muted-foreground">
                        <Loader2 className="h-8 w-8 mb-4 opacity-20" />
                        <p>No results found.</p>
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                data.map((row, i) => (
                  <tr key={i} className="hover:bg-muted/30 transition-colors">
                    {columns.map((col, j) => (
                      <td key={j} className="px-4 py-3">
                        {col.cell
                          ? col.cell({ row })
                          : col.accessorKey
                          ? (row[col.accessorKey] as React.ReactNode)
                          : null}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div>
            Showing {(pagination.pageIndex - 1) * pagination.pageSize + 1} to{" "}
            {Math.min(pagination.pageIndex * pagination.pageSize, pagination.totalRecords)} of{" "}
            {pagination.totalRecords} entries
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => pagination.onPageChange(pagination.pageIndex - 1)}
              disabled={pagination.pageIndex === 1 || isLoading}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center justify-center min-w-[32px] font-medium">
              {pagination.pageIndex}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => pagination.onPageChange(pagination.pageIndex + 1)}
              disabled={pagination.pageIndex === pagination.pageCount || isLoading}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
