import type { HTMLAttributes, ReactNode } from 'react'
import { IconInbox } from '../../icons'
import { cn } from '../../cn'

interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  /** 主标题（如「暂无商品」） */
  title: string
  /** 副说明（弱化色，最多 max-w-sm 换行） */
  description?: string
  /** 底部动作槽（如「新建」按钮） */
  action?: ReactNode
  /** 自定义图标，默认 IconInbox（28px） */
  icon?: ReactNode
}

/**
 * 空态占位（列表/表格无数据时）：图标 + 标题 + 描述 + 动作槽的居中纵向布局。
 * 纯展示件、无状态，颜色全走语义 token（图标 text-fg-subtle / 标题 text-fg /
 * 描述 text-fg-muted），明暗免分支。常用于 DataTable 空表 fallback，也可独立置于任意空白区块。
 */
export function EmptyState({ title, description, action, icon, className, ...rest }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-2 px-6 py-12 text-center',
        className,
      )}
      {...rest}
    >
      <span className="text-fg-subtle">{icon ?? <IconInbox size={28} />}</span>
      <p className="text-sm font-medium text-fg">{title}</p>
      {description && <p className="max-w-sm text-xs text-fg-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
