import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PageHeader } from './PageHeader'

describe('PageHeader 结构', () => {
  it('渲染标题（h1）与说明', () => {
    render(<PageHeader title="商品管理" description="维护商品基础资料" />)
    expect(screen.getByRole('heading', { level: 1, name: '商品管理' })).toHaveClass(
      'text-lg',
      'font-semibold',
      'text-fg',
    )
    expect(screen.getByText('维护商品基础资料')).toHaveClass('text-xs', 'text-fg-muted')
  })

  it('无说明时不渲染描述节点', () => {
    render(<PageHeader title="商品管理" />)
    expect(screen.queryByText(/说明/)).toBeNull()
  })

  it('渲染动作槽', () => {
    render(<PageHeader title="商品管理" actions={<button>新建</button>} />)
    expect(screen.getByRole('button', { name: '新建' })).toBeInTheDocument()
  })

  it('className 追加不丢基础类', () => {
    render(<PageHeader title="x" className="mb-4" />)
    expect(screen.getByRole('heading', { level: 1 }).parentElement!.parentElement).toHaveClass(
      'mb-4',
      'flex',
    )
  })
})
