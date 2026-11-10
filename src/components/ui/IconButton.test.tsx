import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { IconButton } from './IconButton'

function renderIconButton(props: Record<string, unknown> = {}) {
  return render(
    <IconButton aria-label="删除" {...props}>
      <svg data-testid="icon" />
    </IconButton>,
  ).getByRole('button')
}

describe('IconButton 变体', () => {
  it('默认 ghost：图标底色透明、hover 换底', () => {
    const button = renderIconButton()
    expect(button).toHaveClass('text-fg-muted', 'size-8', 'rounded-md')
    expect(button.className).toContain('hover:bg-surface-hover')
    expect(button.className).toContain('hover:text-fg')
  })

  it('active：accent soft 底 + accent 字色', () => {
    const button = renderIconButton({ variant: 'active' })
    expect(button).toHaveClass('bg-accent-soft', 'text-accent')
  })

  it('danger：hover 才转危险色', () => {
    const button = renderIconButton({ variant: 'danger' })
    expect(button).toHaveClass('text-fg-muted')
    expect(button.className).toContain('hover:bg-danger-soft')
    expect(button.className).toContain('hover:text-danger')
  })

  it('sm：28px 紧凑尺寸', () => {
    const button = renderIconButton({ size: 'sm' })
    expect(button).toHaveClass('size-7')
    expect(button).not.toHaveClass('size-8')
  })
})

describe('IconButton 行为', () => {
  it('默认 type=button，避免表单内误提交', () => {
    expect(renderIconButton()).toHaveAttribute('type', 'button')
  })

  it('点击回调透传', () => {
    const onClick = vi.fn()
    fireEvent.click(renderIconButton({ onClick }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('aria-label 必填透传，图标 aria-hidden 不影响命名', () => {
    render(
      <IconButton aria-label="关闭面板">
        <svg data-testid="icon" />
      </IconButton>,
    )
    expect(screen.getByRole('button', { name: '关闭面板' })).toBeInTheDocument()
  })

  it('className 追加不丢基础类', () => {
    const button = renderIconButton({ className: 'ml-2' })
    expect(button).toHaveClass('ml-2', 'inline-flex', 'items-center', 'justify-center')
  })
})
