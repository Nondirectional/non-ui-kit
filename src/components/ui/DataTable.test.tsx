import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DataTable, type Column } from './DataTable'

interface Row {
  id: number
  name: string
  amount: number
}

const columns: Column<Row>[] = [
  { key: 'id', title: 'ID', width: 60 },
  { key: 'name', title: '名称' },
  { key: 'amount', title: '金额', align: 'right', render: (row) => row.amount.toFixed(2) },
]

describe('DataTable 渲染', () => {
  it('渲染行与格式化单元格', () => {
    render(
      <DataTable columns={columns} data={[{ id: 1, name: '苹果', amount: 12.5 }]} rowKey={(row) => row.id} />,
    )
    expect(screen.getByText('苹果')).toBeInTheDocument()
    expect(screen.getByText('12.50')).toBeInTheDocument()
  })

  it('无 render 时读取 row[key]', () => {
    render(<DataTable columns={columns} data={[{ id: 7, name: '梨', amount: 0 }]} rowKey={(row) => row.id} />)
    expect(screen.getByText('7')).toBeInTheDocument()
  })

  it('空数据显示空态（可定制标题）', () => {
    render(<DataTable columns={columns} data={[]} rowKey={(row) => row.id} emptyTitle="暂无商品" />)
    expect(screen.getByText('暂无商品')).toBeInTheDocument()
  })

  it('loading 渲染骨架行（5 行）', () => {
    const { container } = render(
      <DataTable columns={columns} data={[]} rowKey={(row) => row.id} loading />,
    )
    expect(container.querySelectorAll('tbody tr')).toHaveLength(5)
  })

  it('接入分页时渲染分页条并透传翻页', () => {
    const onChange = vi.fn()
    render(
      <DataTable
        columns={columns}
        data={[{ id: 1, name: '苹果', amount: 1 }]}
        rowKey={(row) => row.id}
        pagination={{ page: 1, pageSize: 20, total: 45, onChange }}
      />,
    )
    expect(screen.getByText('共 45 条')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '下一页' }))
    expect(onChange).toHaveBeenCalledWith(2, 20)
  })
})
