import type { ReactNode } from 'react'
import { cn } from '../../cn'

interface FormFieldProps {
  /** 字段标签 */
  label: string
  /** 关联控件的 id（label htmlFor 与控件 id 对齐，点标签可聚焦） */
  htmlFor?: string
  /** 必填标记（标签后追加红色星号） */
  required?: boolean
  /** 校验错误信息（存在时优先于 hint 展示，role=alert） */
  error?: string
  /** 提示信息（无错误时展示） */
  hint?: string
  /** 字段控件（Input / Select / DatePicker 等） */
  children: ReactNode
  /** 只追加布局类 */
  className?: string
}

/**
 * 表单字段包裹件：label（可选必填星号）+ 控件 + 错误/提示三行纵向布局。
 * 把「label[htmlFor] + 控件 + 校验文案」的组合模式固化——与 Checkbox /
 * RadioGroup「label 由消费方组合」的哲学一致，只是更高一层的成品。
 * error 存在时取代 hint 展示（role=alert 供读屏即时播报）。纯展示、无状态，
 * 颜色全走语义 token，明暗免分支。
 */
export function FormField({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn('space-y-1', className)}>
      <label htmlFor={htmlFor} className="block text-xs font-medium text-fg-muted">
        {label}
        {required && <span className="ml-0.5 text-danger">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-fg-subtle">{hint}</p>
      )}
    </div>
  )
}
