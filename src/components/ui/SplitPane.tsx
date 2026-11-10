import { useRef, useState } from 'react'
import type {
  HTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from 'react'
import { cn } from '../../cn'

export interface SplitPaneProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** 左侧内容 */
  left: ReactNode
  /** 右侧内容 */
  right: ReactNode
  /** 非受控初始比例（0–1），默认 0.5 */
  defaultRatio?: number
  /** 受控比例（0–1；传了即受控） */
  ratio?: number
  /** 最小比例，默认 0.25 */
  minRatio?: number
  /** 最大比例，默认 0.75 */
  maxRatio?: number
  /** 比例变化回调（拖拽 / 键盘调整） */
  onRatioChange?: (ratio: number) => void
  /** 分隔条 aria-label，默认「调整分栏宽度」 */
  separatorLabel?: string
  leftClassName?: string
  rightClassName?: string
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/**
 * 可拖拽左右分栏：pointer capture 拖拽 + 键盘（←/→ 步进 2%、Home/End 到边界）
 * 均可调整比例；分隔条带 role="separator" 与 aria-valuenow，符合无障碍契约。
 * 受控（ratio + onRatioChange）与非受控（defaultRatio）都支持；ratio 钳制在
 * [minRatio, maxRatio]。布局只用 flex + 百分比宽度，无第三方依赖。
 */
export function SplitPane({
  left,
  right,
  defaultRatio = 0.5,
  ratio,
  minRatio = 0.25,
  maxRatio = 0.75,
  onRatioChange,
  separatorLabel = '调整分栏宽度',
  leftClassName,
  rightClassName,
  className,
  ...rest
}: SplitPaneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [innerRatio, setInnerRatio] = useState(() => clamp(defaultRatio, minRatio, maxRatio))
  const [dragging, setDragging] = useState(false)
  const controlled = ratio !== undefined
  const current = clamp(controlled ? ratio : innerRatio, minRatio, maxRatio)

  const commit = (next: number) => {
    const clamped = clamp(next, minRatio, maxRatio)
    if (!controlled) setInnerRatio(clamped)
    onRatioChange?.(clamped)
  }

  const updateFromPointer = (clientX: number) => {
    const element = containerRef.current
    if (!element) return
    const rect = element.getBoundingClientRect()
    if (rect.width <= 0) return
    commit((clientX - rect.left) / rect.width)
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.currentTarget.setPointerCapture?.(event.pointerId)
    setDragging(true)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    updateFromPointer(event.clientX)
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    setDragging(false)
    event.currentTarget.releasePointerCapture?.(event.pointerId)
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = 0.02
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      commit(current - step)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      commit(current + step)
    } else if (event.key === 'Home') {
      event.preventDefault()
      commit(minRatio)
    } else if (event.key === 'End') {
      event.preventDefault()
      commit(maxRatio)
    }
  }

  return (
    <div ref={containerRef} className={cn('flex w-full min-w-0', className)} {...rest}>
      <div
        style={{ width: `${current * 100}%` }}
        className={cn('min-w-0 shrink-0 overflow-hidden', leftClassName)}
      >
        {left}
      </div>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={separatorLabel}
        aria-valuemin={Math.round(minRatio * 100)}
        aria-valuemax={Math.round(maxRatio * 100)}
        aria-valuenow={Math.round(current * 100)}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className={cn(
          'group relative w-1.5 shrink-0 cursor-col-resize touch-none focus-visible:outline-none',
          dragging && 'select-none',
        )}
      >
        <span
          aria-hidden
          className={cn(
            'absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-border transition-colors group-hover:bg-accent group-focus-visible:bg-accent',
            dragging && 'bg-accent',
          )}
        />
      </div>
      <div className={cn('min-w-0 flex-1 overflow-hidden', rightClassName)}>{right}</div>
    </div>
  )
}
