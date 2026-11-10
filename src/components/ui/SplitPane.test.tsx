import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SplitPane } from './SplitPane'

function renderPane(props: Record<string, unknown> = {}) {
  return render(<SplitPane left={<div>左侧</div>} right={<div>右侧</div>} {...props} />)
}

describe('SplitPane 基础布局', () => {
  it('默认 50/50，分隔条提供 aria 值', () => {
    renderPane()
    const separator = screen.getByRole('separator')
    expect(separator).toHaveAttribute('aria-orientation', 'vertical')
    expect(separator).toHaveAttribute('aria-valuenow', '50')
    expect(screen.getByText('左侧').parentElement).toHaveStyle({ width: '50%' })
  })

  it('defaultRatio 被钳制在 [minRatio, maxRatio]', () => {
    renderPane({ defaultRatio: 0.9, minRatio: 0.2, maxRatio: 0.75 })
    expect(screen.getByRole('separator')).toHaveAttribute('aria-valuenow', '75')
  })

  it('自定义 separatorLabel', () => {
    renderPane({ separatorLabel: '调整笔记编辑区宽度' })
    expect(screen.getByRole('separator', { name: '调整笔记编辑区宽度' })).toBeInTheDocument()
  })
})

describe('SplitPane 键盘调整', () => {
  it('→ / ← 步进 2%，Home/End 到边界，并回调', () => {
    const onRatioChange = vi.fn()
    renderPane({ onRatioChange })
    const separator = screen.getByRole('separator')

    fireEvent.keyDown(separator, { key: 'ArrowRight' })
    expect(onRatioChange).toHaveBeenLastCalledWith(0.52)
    expect(separator).toHaveAttribute('aria-valuenow', '52')

    fireEvent.keyDown(separator, { key: 'ArrowLeft' })
    expect(onRatioChange).toHaveBeenLastCalledWith(0.5)

    fireEvent.keyDown(separator, { key: 'Home' })
    expect(onRatioChange).toHaveBeenLastCalledWith(0.25)

    fireEvent.keyDown(separator, { key: 'End' })
    expect(onRatioChange).toHaveBeenLastCalledWith(0.75)
  })

  it('受控 ratio 覆盖内部状态', () => {
    renderPane({ ratio: 0.3 })
    expect(screen.getByRole('separator')).toHaveAttribute('aria-valuenow', '30')
  })
})

describe('SplitPane 指针拖拽', () => {
  it('pointer 移动按容器宽度换算比例', () => {
    const onRatioChange = vi.fn()
    const { container } = renderPane({ onRatioChange })
    const root = container.firstElementChild as HTMLElement
    vi.spyOn(root, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      right: 1000,
      bottom: 100,
      width: 1000,
      height: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect)

    const separator = screen.getByRole('separator')
    fireEvent.pointerDown(separator, { clientX: 500, pointerId: 1 })
    fireEvent.pointerMove(separator, { clientX: 700, pointerId: 1 })
    expect(onRatioChange).toHaveBeenLastCalledWith(0.7)
    fireEvent.pointerUp(separator, { clientX: 700, pointerId: 1 })
  })
})
