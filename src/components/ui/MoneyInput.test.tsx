import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MoneyInput } from './MoneyInput'

describe('MoneyInput 数值归一化', () => {
  it('失焦时按 precision 归一化（Decimal，非浮点）', () => {
    const onChange = vi.fn()
    render(<MoneyInput value="" onChange={onChange} />)
    const input = screen.getByRole('textbox')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '12.5' } })
    fireEvent.blur(input)
    expect(onChange).toHaveBeenCalledWith('12.50')
  })

  it('自定义 precision=4 归一化到四位', () => {
    const onChange = vi.fn()
    render(<MoneyInput value="" onChange={onChange} precision={4} />)
    const input = screen.getByRole('textbox')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '3.1' } })
    fireEvent.blur(input)
    expect(onChange).toHaveBeenCalledWith('3.1000')
  })

  it('回车提交也触发归一化', () => {
    const onChange = vi.fn()
    render(<MoneyInput value="" onChange={onChange} />)
    const input = screen.getByRole('textbox')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '7' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onChange).toHaveBeenCalledWith('7.00')
  })

  it('非法字符被过滤（字母/多余小数点）', () => {
    render(<MoneyInput value="" onChange={() => {}} />)
    const input = screen.getByRole('textbox') as HTMLInputElement
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '1a2.3.4' } })
    expect(input.value).toBe('12.34')
  })

  it('默认过滤负号，allowNegative 时放行', () => {
    const { rerender } = render(<MoneyInput value="" onChange={() => {}} />)
    const input = screen.getByRole('textbox') as HTMLInputElement
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '-5' } })
    expect(input.value).toBe('5')

    rerender(<MoneyInput value="" onChange={() => {}} allowNegative />)
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '-5' } })
    expect(input.value).toBe('-5')
  })

  it('空输入失焦回写空串', () => {
    const onChange = vi.fn()
    render(<MoneyInput value="1.00" onChange={onChange} />)
    const input = screen.getByRole('textbox')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '' } })
    fireEvent.blur(input)
    expect(onChange).toHaveBeenCalledWith('')
  })
})
