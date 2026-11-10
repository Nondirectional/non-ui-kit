import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FormField } from './FormField'
import { Input } from './Input'

describe('FormField 结构', () => {
  it('label 与 htmlFor 关联控件，点标签可聚焦', () => {
    render(
      <FormField label="名称" htmlFor="name">
        <Input id="name" />
      </FormField>,
    )
    expect(screen.getByLabelText('名称')).toBe(screen.getByRole('textbox'))
  })

  it('required 追加红色星号', () => {
    const { container } = render(
      <FormField label="编码" required>
        <Input />
      </FormField>,
    )
    const star = container.querySelector('label span')
    expect(star).not.toBeNull()
    expect(star).toHaveTextContent('*')
    expect(star).toHaveClass('text-danger')
  })

  it('error 优先于 hint，role=alert', () => {
    render(
      <FormField label="金额" error="金额不能为空" hint="最多两位小数">
        <Input />
      </FormField>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('金额不能为空')
    expect(screen.queryByText('最多两位小数')).toBeNull()
  })

  it('无 error 时展示 hint', () => {
    render(
      <FormField label="金额" hint="最多两位小数">
        <Input />
      </FormField>,
    )
    expect(screen.getByText('最多两位小数')).toHaveClass('text-xs', 'text-fg-subtle')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('className 追加不丢基础类', () => {
    const { container } = render(
      <FormField label="x" className="col-span-2">
        <Input />
      </FormField>,
    )
    expect(container.firstElementChild).toHaveClass('col-span-2', 'space-y-1')
  })
})
