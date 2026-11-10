import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { QuantityInput } from './QuantityInput'

describe('QuantityInput 计量精度预设', () => {
  it('默认 4 位小数、占位 0.0000，不允许负数', () => {
    const onChange = vi.fn()
    render(<QuantityInput value="" onChange={onChange} />)
    const input = screen.getByRole('textbox') as HTMLInputElement
    expect(input.placeholder).toBe('0.0000')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '-2.5' } })
    expect(input.value).toBe('2.5')
    fireEvent.blur(input)
    expect(onChange).toHaveBeenCalledWith('2.5000')
  })

  it('自定义 precision 生效', () => {
    const onChange = vi.fn()
    render(<QuantityInput value="" onChange={onChange} precision={2} />)
    const input = screen.getByRole('textbox')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '8' } })
    fireEvent.blur(input)
    expect(onChange).toHaveBeenCalledWith('8.00')
  })
})
