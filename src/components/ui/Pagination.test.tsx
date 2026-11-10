import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Pagination } from './Pagination'

describe('Pagination 分页交互', () => {
  it('渲染总数并触发翻页', () => {
    const onChange = vi.fn()
    render(<Pagination page={1} pageSize={20} total={45} onChange={onChange} />)

    expect(screen.getByText('共 45 条')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '下一页' }))
    expect(onChange).toHaveBeenCalledWith(2, 20)
  })

  it('首页禁用上一页，末页禁用下一页', () => {
    render(<Pagination page={1} pageSize={20} total={45} onChange={() => {}} />)
    expect(screen.getByRole('button', { name: '上一页' })).toBeDisabled()
  })

  it('末页禁用下一页', () => {
    render(<Pagination page={3} pageSize={20} total={45} onChange={() => {}} />)
    expect(screen.getByRole('button', { name: '下一页' })).toBeDisabled()
  })

  it('点击页码上报该页；当前页 aria-current=page', () => {
    const onChange = vi.fn()
    render(<Pagination page={1} pageSize={10} total={50} onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: '3' }))
    expect(onChange).toHaveBeenCalledWith(3, 10)
    expect(screen.getByRole('button', { name: '1' })).toHaveAttribute('aria-current', 'page')
  })

  it('总页数不足 5 时全部页码可见（窗口不越界）', () => {
    render(<Pagination page={1} pageSize={10} total={30} onChange={() => {}} />)
    for (const p of ['1', '2', '3']) {
      expect(screen.getByRole('button', { name: p })).toBeInTheDocument()
    }
    expect(screen.queryByRole('button', { name: '4' })).toBeNull()
  })

  it('labels 覆盖默认文案（i18n）', () => {
    render(
      <Pagination
        page={1}
        pageSize={20}
        total={45}
        onChange={() => {}}
        labels={{ total: (t) => `${t} items`, prev: 'Prev', next: 'Next', perPage: 'Rows' }}
      />,
    )
    expect(screen.getByText('45 items')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Prev' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument()
  })
})
