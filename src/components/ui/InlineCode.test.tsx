import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { InlineCode } from './InlineCode'

describe('InlineCode', () => {
  it('渲染为 code 元素并保留内容', () => {
    render(<InlineCode>/remember 内容</InlineCode>)
    const element = screen.getByText('/remember 内容')
    expect(element.tagName).toBe('CODE')
  })

  it('带行内 chip 的基础样式，并可追加布局类', () => {
    render(<InlineCode className="ml-1">/compact</InlineCode>)
    const element = screen.getByText('/compact')
    expect(element.className).toContain('rounded-sm')
    expect(element.className).toContain('bg-surface-hover')
    expect(element.className).toContain('px-1')
    expect(element.className).toContain('font-mono')
    expect(element.className).toContain('ml-1')
  })
})
