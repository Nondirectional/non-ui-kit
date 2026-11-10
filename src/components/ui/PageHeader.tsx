import type { ReactNode } from 'react'
import { cn } from '../../cn'

interface PageHeaderProps {
  /** 页面标题 */
  title: string
  /** 副标题/说明（弱化色） */
  description?: string
  /** 右侧动作区（按钮等） */
  actions?: ReactNode
  /** 只追加布局类 */
  className?: string
}

/**
 * 页面头：左侧标题 + 说明，右侧动作槽两端对齐；窄屏自动换行。
 * 版式级组件（非交互控件），颜色全走语义 token（标题 text-fg / 说明 text-fg-muted），
 * 明暗免分支。用于每个业务页顶部统一骨架。
 */
export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-3', className)}>
      <div className="min-w-0">
        <h1 className="text-lg font-semibold text-fg">{title}</h1>
        {description && <p className="mt-0.5 text-xs text-fg-muted">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}
