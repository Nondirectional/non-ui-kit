import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { ThemeToggle } from './ThemeToggle'

describe('ThemeToggle 三态循环', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('默认 system，点击按 light → dark → system 循环并写 localStorage', () => {
    const key = 'theme-toggle-cycle-test'
    render(<ThemeToggle storageKey={key} />)
    const button = screen.getByRole('button')

    expect(button).toHaveAttribute('aria-label', '主题：跟随系统（点击切换为浅色）')
    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-label', '主题：浅色（点击切换为深色）')
    expect(localStorage.getItem(key)).toBe('light')

    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-label', '主题：深色（点击切换为跟随系统）')
    expect(localStorage.getItem(key)).toBe('dark')

    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-label', '主题：跟随系统（点击切换为浅色）')
    expect(localStorage.getItem(key)).toBe('system')
  })

  it('支持 labels 覆盖（i18n）', () => {
    render(
      <ThemeToggle
        storageKey="theme-toggle-labels-test"
        labels={{ theme: 'Theme', light: 'Light', dark: 'Dark', system: 'System' }}
      />,
    )
    expect(screen.getByRole('button')).toHaveAttribute(
      'aria-label',
      'Theme：System（点击切换为Light）',
    )
  })

  it('className 透传到按钮且不丢基础类', () => {
    render(<ThemeToggle storageKey="theme-toggle-class-test" className="mb-2" />)
    expect(screen.getByRole('button')).toHaveClass('mb-2', 'inline-flex', 'size-8')
  })
})
