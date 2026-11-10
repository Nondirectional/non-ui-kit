import type { ReactNode } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type TableSort,
} from './Table'
import { Pagination } from './Pagination'
import { EmptyState } from './EmptyState'

export interface Column<T> {
  /** 列标识，同时作为默认取值键（无 render 时读 row[key]）与 React key */
  key: string
  /** 表头文案 */
  title: string
  width?: number | string
  align?: 'left' | 'center' | 'right'
  /** 该列可排序（需同时传 sort + onSortChange 才生效） */
  sortable?: boolean
  /** 自定义单元格渲染；缺省读 row[key] */
  render?: (row: T) => ReactNode
}

export interface DataTablePagination {
  page: number
  pageSize: number
  total: number
  onChange: (page: number, pageSize: number) => void
  pageSizeOptions?: number[]
}

export interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  /** 行唯一键 */
  rowKey: (row: T) => string | number
  /** 加载中显示骨架行 */
  loading?: boolean
  /** 接入分页（不传则不渲染分页条） */
  pagination?: DataTablePagination
  /** 受控排序状态 */
  sort?: TableSort | null
  onSortChange?: (sort: TableSort) => void
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: ReactNode
  /** 表格最小宽度（宽表横向滚动） */
  minWidth?: number | string
  className?: string
}

const SKELETON_ROWS = 5

/**
 * 数据表格组装件：泛型列配置 + 骨架屏 loading + 空态 + 受控排序 + 分页，
 * 建在 Table / Pagination / EmptyState 之上。只做组装、不持有数据——排序重排
 * 与分页取数均由消费方依据 sort / onSortChange / pagination.onChange 完成。
 * 纯展示组件，颜色全走语义 token，明暗免分支。
 */
export function DataTable<T>({
  columns,
  data,
  rowKey,
  loading = false,
  pagination,
  sort,
  onSortChange,
  emptyTitle = '暂无数据',
  emptyDescription,
  emptyAction,
  minWidth,
  className,
}: DataTableProps<T>) {
  return (
    <div className={className ? `space-y-3 ${className}` : 'space-y-3'}>
      <Table sort={sort} onSortChange={onSortChange} style={{ minWidth }}>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead
                key={column.key}
                sortKey={column.sortable ? column.key : undefined}
                style={{ width: column.width, textAlign: column.align ?? 'left' }}
              >
                {column.title}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading &&
            Array.from({ length: SKELETON_ROWS }).map((_, index) => (
              <TableRow key={`skeleton-${index}`}>
                {columns.map((column) => (
                  <TableCell key={column.key}>
                    <span className="block h-4 w-full max-w-24 animate-pulse rounded-sm bg-surface-hover" />
                  </TableCell>
                ))}
              </TableRow>
            ))}

          {!loading && data.length === 0 && (
            <TableRow>
              <TableCell colSpan={columns.length}>
                <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
              </TableCell>
            </TableRow>
          )}

          {!loading &&
            data.map((row) => (
              <TableRow key={rowKey(row)}>
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    style={{ textAlign: column.align ?? 'left' }}
                    className={column.align === 'right' ? 'tabular-nums' : undefined}
                  >
                    {column.render
                      ? column.render(row)
                      : String((row as Record<string, unknown>)[column.key] ?? '')}
                  </TableCell>
                ))}
              </TableRow>
            ))}
        </TableBody>
      </Table>

      {pagination && (
        <Pagination
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          onChange={pagination.onChange}
          pageSizeOptions={pagination.pageSizeOptions}
        />
      )}
    </div>
  )
}
