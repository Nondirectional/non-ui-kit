import { forwardRef } from 'react'
import type { HTMLAttributes } from 'react'
import { cn } from '../../cn'

export interface InlineCodeProps extends HTMLAttributes<HTMLElement> {}

/**
 * 行内代码 chip：用于提示文案中的命令、键名、占位符（`/remember`、`/compact`）。
 * 只负责行内视觉（soft 底 + 等宽字体 + 紧凑圆角），代码块的高亮仍由消费方
 * 的 Markdown 渲染器承担。className 只追加布局类（如 ml-1）。
 */
export const InlineCode = forwardRef<HTMLElement, InlineCodeProps>(function InlineCode(
  { className, ...rest },
  ref,
) {
  return (
    <code
      ref={ref}
      className={cn('rounded-sm bg-surface-hover px-1 font-mono', className)}
      {...rest}
    />
  )
})
