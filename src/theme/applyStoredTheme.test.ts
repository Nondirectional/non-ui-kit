import { beforeEach, describe, expect, it } from 'vitest'
import { applyStoredTheme } from './applyStoredTheme'

describe('applyStoredTheme', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
  })

  it('存储为 dark 时挂上 .dark', () => {
    localStorage.setItem('theme', 'dark')
    applyStoredTheme()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('存储为 light 时不挂 .dark', () => {
    localStorage.setItem('theme', 'light')
    applyStoredTheme()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('支持自定义 storage key', () => {
    localStorage.setItem('app-theme', 'dark')
    applyStoredTheme('app-theme')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('无存储值时跟随系统（测试环境默认亮色）', () => {
    applyStoredTheme()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })
})
