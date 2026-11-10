import { Button } from './Button'
import { Select, SelectItem } from './Select'
import { cn } from '../../cn'

interface PaginationProps {
  /** 当前页（1 起） */
  page: number
  /** 每页条数 */
  pageSize: number
  /** 记录总数 */
  total: number
  /** 改变页码 / 每页条数；切每页条数时回调 (1, newPageSize)，由消费方重取数据 */
  onChange: (page: number, pageSize: number) => void
  /** 每页条数候选，默认 [10, 20, 50, 100] */
  pageSizeOptions?: number[]
  /** 文案定制（默认简体中文） */
  labels?: Partial<PaginationLabels>
  /** 只追加布局类 */
  className?: string
}

export interface PaginationLabels {
  total: (total: number) => string
  perPage: string
  prev: string
  next: string
  pageSizeAria: string
}

const DEFAULT_LABELS: PaginationLabels = {
  total: (total) => `共 ${total} 条`,
  perPage: '每页',
  prev: '上一页',
  next: '下一页',
  pageSizeAria: '每页条数',
}

/**
 * 页窗口：最多 5 个连续页码，尽量让当前页居中；边界处贴齐首/尾。
 * 总页数不足 5 时返回全部页码。
 */
function pageWindow(current: number, totalPages: number): number[] {
  const start = Math.max(1, Math.min(current - 2, totalPages - 4))
  const end = Math.min(totalPages, start + 4)
  const pages: number[] = []
  for (let p = start; p <= end; p += 1) pages.push(p)
  return pages
}

/**
 * 分页条（列表页标配）：左侧「共 N 条 | 每页 [Select]」，右侧「上一页 [1..n] 下一页」。
 * 受控：page / pageSize / total 全由消费方持有，组件只上报 onChange(page, pageSize)；
 * 切换每页条数时自动回到第 1 页。当前页按钮 aria-current="page"，首页/末页禁用对应方向。
 * 文案默认简体中文，可经 labels 覆盖（i18n / 多语言场景）。
 */
export function Pagination({
  page,
  pageSize,
  total,
  onChange,
  pageSizeOptions = [10, 20, 50, 100],
  labels,
  className,
}: PaginationProps) {
  const l = { ...DEFAULT_LABELS, ...labels }
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const pages = pageWindow(page, totalPages)

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 text-xs text-fg-muted',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span>{l.total(total)}</span>
        <span className="text-fg-subtle">|</span>
        <span>{l.perPage}</span>
        <Select
          value={String(pageSize)}
          onValueChange={(value) => onChange(1, Number(value))}
          width="auto"
          aria-label={l.pageSizeAria}
        >
          {pageSizeOptions.map((option) => (
            <SelectItem key={option} value={String(option)}>
              {option}
            </SelectItem>
          ))}
        </Select>
      </div>

      <div className="flex items-center gap-1">
        <Button
          size="sm"
          variant="ghost"
          disabled={page <= 1}
          onClick={() => onChange(page - 1, pageSize)}
        >
          {l.prev}
        </Button>
        {pages.map((p) => (
          <Button
            key={p}
            size="sm"
            variant={p === page ? 'primary' : 'ghost'}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onChange(p, pageSize)}
          >
            {p}
          </Button>
        ))}
        <Button
          size="sm"
          variant="ghost"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1, pageSize)}
        >
          {l.next}
        </Button>
      </div>
    </div>
  )
}
