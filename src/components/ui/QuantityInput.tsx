import { MoneyInput } from './MoneyInput'

interface QuantityInputProps {
  /** 受控值（格式化后的字符串，如 '12.0000'） */
  value: string
  /** 归一化后的值回调 */
  onChange: (value: string) => void
  /** 小数位，默认 4（计量精度） */
  precision?: number
  disabled?: boolean
  id?: string
  placeholder?: string
  /** 只追加布局类 */
  className?: string
}

/**
 * 数量输入：MoneyInput 的计量精度预设（默认 4 位小数、占位 '0.0000'、不允许负数）。
 * 语义区别于金额输入，但数值归一化逻辑完全复用（Decimal 精度、草稿编辑、失焦回写）。
 */
export function QuantityInput({
  value,
  onChange,
  precision = 4,
  disabled,
  id,
  placeholder = '0.0000',
  className,
}: QuantityInputProps) {
  return (
    <MoneyInput
      value={value}
      onChange={onChange}
      precision={precision}
      disabled={disabled}
      id={id}
      placeholder={placeholder}
      allowNegative={false}
      className={className}
    />
  )
}
