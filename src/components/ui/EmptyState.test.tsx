import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EmptyState } from './EmptyState'
import { renderInTheme } from '../../test/theme'

describe('EmptyState 基本渲染', () => {
  it('渲染标题；无描述/动作时不渲染它们', () => {
    render(<EmptyState title="暂无数据" />)
    expect(screen.getByText('暂无数据')).toBeInTheDocument()
    expect(screen.queryByText(/描述/)).toBeNull()
  })

  it('渲染描述与动作槽', () => {
    render(
      <EmptyState title="暂无商品" description="先创建商品再回来" action={<button>新建</button>} />,
    )
    expect(screen.getByText('暂无商品')).toHaveClass('text-sm', 'font-medium', 'text-fg')
    expect(screen.getByText('先创建商品再回来')).toHaveClass('text-xs', 'text-fg-muted')
    expect(screen.getByRole('button', { name: '新建' })).toBeInTheDocument()
  })

  it('自定义 icon 覆盖默认 IconInbox', () => {
    const { container } = render(<EmptyState title="空" icon={<svg data-testid="custom-icon" />} />)
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument()
    expect(container.querySelector('span.text-fg-subtle svg')).not.toBeNull()
  })

  it('className 追加不丢基础类，原生属性透传', () => {
    render(<EmptyState title="空" className="py-4" data-testid="empty" />)
    const el = screen.getByTestId('empty')
    expect(el).toHaveClass('py-4', 'flex', 'flex-col')
  })

  it('暗色容器下类串与亮色逐字一致（无 dark: 分支）', () => {
    const light = render(<EmptyState title="空" description="说明" />)
    const dark = renderInTheme(<EmptyState title="空" description="说明" />, 'dark')
    expect(dark.container.querySelector('.dark > div')!.className).toBe(
      light.container.querySelector('div')!.className,
    )
    expect(dark.container.querySelector('.dark > div')!.className).not.toMatch(/dark:/)
  })
})
