import { render } from '@testing-library/react'
import rehypeHighlight from 'rehype-highlight'
import { describe, expect, it, vi } from 'vitest'
import { Markdown } from './Markdown'

/*
 * memo 用例需要观测「同 props 是否重解析」：把 rehype-highlight 包一层计数 mock，
 * 仍调用真实实现，GFM / 高亮断言不受影响。
 */
vi.mock('rehype-highlight', async (importOriginal) => {
  const actual = await importOriginal<typeof import('rehype-highlight')>()
  return { default: vi.fn(actual.default) }
})

describe('Markdown', () => {
  it('渲染 GFM 表格', () => {
    const { container } = render(<Markdown content={'| 名称 | 值 |\n| - | - |\n| a | 1 |'} />)
    const table = container.querySelector('table')
    expect(table).toBeInTheDocument()
    expect(table?.querySelectorAll('th')).toHaveLength(2)
    expect(table?.querySelectorAll('td')).toHaveLength(2)
  })

  it('渲染 GFM 任务列表（checkbox 为 disabled）', () => {
    const { container } = render(<Markdown content={'- [x] 已完成\n- [ ] 待办'} />)
    const checkboxes = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')
    expect(checkboxes).toHaveLength(2)
    expect(checkboxes[0]).toBeChecked()
    expect(checkboxes[0]).toBeDisabled()
    expect(checkboxes[1]).not.toBeChecked()
  })

  it('代码块高亮并带 hljs 类名', () => {
    const { container } = render(<Markdown content={'```js\nconst answer = 42\n```'} />)
    const code = container.querySelector('pre code')
    expect(code).toHaveClass('hljs', 'language-js')
    expect(code?.querySelector('.hljs-keyword')).toBeInTheDocument()
  })

  it('无语言标注的代码块不高亮（rehype-highlight 默认 detect=false，与 zhiyu 一致）', () => {
    const { container } = render(<Markdown content={'```\nconst answer = 42\n```'} />)
    expect(container.querySelector('pre code')).not.toHaveClass('hljs')
  })

  it('streaming=true 时在末尾渲染 aria-hidden 光标', () => {
    const { container } = render(<Markdown content="你好" streaming />)
    const cursor = container.querySelector('.streaming-cursor')
    expect(cursor).toHaveAttribute('aria-hidden', 'true')
    expect(container.firstElementChild?.lastElementChild).toBe(cursor)
  })

  it('streaming 缺省时不渲染光标', () => {
    const { container } = render(<Markdown content="你好" />)
    expect(container.querySelector('.streaming-cursor')).not.toBeInTheDocument()
  })

  it('className 只追加布局类', () => {
    const { container } = render(<Markdown content="正文" className="max-w-none" />)
    expect(container.firstChild).toHaveClass('markdown-body', 'max-w-none')
  })

  it('memo：同 props 重渲染不重解析', () => {
    const plugin = vi.mocked(rehypeHighlight)
    plugin.mockClear()
    const { rerender } = render(<Markdown content="hello" />)
    expect(plugin).toHaveBeenCalledTimes(1)

    rerender(<Markdown content="hello" />)
    expect(plugin).toHaveBeenCalledTimes(1)

    rerender(<Markdown content="changed" />)
    expect(plugin).toHaveBeenCalledTimes(2)
  })
})
