import { forwardRef, useState } from 'react'
import Decimal from 'decimal.js'
import { Input } from './Input'

interface MoneyInputProps {
  /** 受控值（格式化后的字符串，如 '12.50'） */
  value: string
  /** 归一化后的值回调（失焦/回车时触发） */
  onChange: (value: string) => void
  /** 小数位，默认 2（金额）；数量场景可传 4 */
  precision?: number
  disabled?: boolean
  id?: string
  placeholder?: string
  /** 允许负数（默认 false，输入中的负号会被过滤） */
  allowNegative?: boolean
  /** 只追加布局类 */
  className?: string
}

/** 过滤非法字符：仅保留数字、一个小数点、可选前置负号 */
function sanitize(raw: string, allowNegative: boolean): string {
  let next = raw.replace(/[^\d.-]/g, '')
  if (!allowNegative) next = next.replace(/-/g, '')
  const firstDot = next.indexOf('.')
  if (firstDot >= 0) {
    next = next.slice(0, firstDot + 1) + next.slice(firstDot + 1).replace(/\./g, '')
  }
  return next
}

/**
 * 金额/数量输入：聚焦时用原始草稿（便于编辑），失焦或回车时用 Decimal 归一化到
 * `precision` 位小数回写（避免浮点误差）——受控 value 始终是规整字符串。非法/空输入
 * 保持原值不变。基于 Input（样式同款），颜色/边框全走 Input 语义 token，明暗免分支。
 * 精度敏感场景（货币/计量）专用，通用受控优先。
 */
export const MoneyInput = forwardRef<HTMLInputElement, MoneyInputProps>(function MoneyInput(
  {
    value,
    onChange,
    precision = 2,
    disabled,
    id,
    placeholder = '0.00',
    allowNegative = false,
    className,
  },
  ref,
) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')

  const commit = () => {
    if (!editing) return
    setEditing(false)
    if (draft.trim() === '') {
      onChange('')
      return
    }
    try {
      const decimal = new Decimal(draft)
      if (decimal.isNaN()) throw new Error('NaN')
      onChange(decimal.toFixed(precision))
    } catch {
      // 非法输入：保留原值不动
    }
  }

  return (
    <Input
      ref={ref}
      id={id}
      className={className}
      inputMode="decimal"
      value={editing ? draft : value}
      disabled={disabled}
      placeholder={placeholder}
      onFocus={() => {
        setDraft(value)
        setEditing(true)
      }}
      onChange={(event) => setDraft(sanitize(event.target.value, allowNegative))}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') commit()
      }}
    />
  )
})
