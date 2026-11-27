import { act, render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { isNearBottom, useStickToBottom } from './useStickToBottom'
import type { StickToBottomApi } from './useStickToBottom'

const scrollTo = vi.spyOn(Element.prototype, 'scrollTo')

beforeEach(() => {
  scrollTo.mockClear()
})

/** jsdom 下 scrollTop / scrollHeight / clientHeight 恒为 0，用实例属性覆盖滚动几何 */
function setGeometry(
  el: Element,
  geometry: { scrollHeight: number; scrollTop: number; clientHeight: number },
) {
  Object.defineProperty(el, 'scrollHeight', { configurable: true, value: geometry.scrollHeight })
  Object.defineProperty(el, 'scrollTop', { configurable: true, value: geometry.scrollTop })
  Object.defineProperty(el, 'clientHeight', { configurable: true, value: geometry.clientHeight })
}

let api: StickToBottomApi

function Harness({ threshold, deps }: { threshold?: number; deps?: readonly unknown[] }) {
  api = useStickToBottom({ threshold, deps })
  // React 19 的 RefObject 不变型（current 可写），HTMLElement 的 ref 不能直接塞给 <div>：
  // 用回调 ref 绑定
  return <div ref={(el) => { api.containerRef.current = el }} />
}

describe('isNearBottom', () => {
  it('严格小于阈值才算贴底：23 跟随 / 24、25 不跟随（默认 24）', () => {
    expect(isNearBottom(23, 24)).toBe(true)
    expect(isNearBottom(24, 24)).toBe(false)
    expect(isNearBottom(25, 24)).toBe(false)
  })

  it('支持自定义阈值', () => {
    expect(isNearBottom(99, 100)).toBe(true)
    expect(isNearBottom(100, 100)).toBe(false)
  })
})

describe('useStickToBottom', () => {
  it('初始处于跟随态，挂载时贴底一次', () => {
    render(<Harness />)
    expect(api.isStuck()).toBe(true)
    expect(api.containerRef.current).toBeInstanceOf(HTMLDivElement)
    expect(scrollTo).toHaveBeenCalledTimes(1)
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })

  it('未传 deps 时只在挂载时贴底一次，后续重渲染不重复', () => {
    const { rerender } = render(<Harness />)
    expect(scrollTo).toHaveBeenCalledTimes(1)
    rerender(<Harness />)
    expect(scrollTo).toHaveBeenCalledTimes(1)
  })

  it('距底 40px 时 onScroll 暂停跟随；滚回近底后恢复', () => {
    render(<Harness />)
    const el = api.containerRef.current!
    setGeometry(el, { scrollHeight: 500, scrollTop: 100, clientHeight: 360 })
    act(() => api.onScroll({} as never))
    expect(api.isStuck()).toBe(false)

    setGeometry(el, { scrollHeight: 500, scrollTop: 140, clientHeight: 360 })
    act(() => api.onScroll({} as never))
    expect(api.isStuck()).toBe(true)
  })

  it('滚离后 deps 变化不触发 scrollTo', () => {
    const { rerender } = render(<Harness deps={[1]} />)
    expect(scrollTo).toHaveBeenCalledTimes(1)
    setGeometry(api.containerRef.current!, { scrollHeight: 500, scrollTop: 100, clientHeight: 360 })
    act(() => api.onScroll({} as never))
    rerender(<Harness deps={[2]} />)
    expect(scrollTo).toHaveBeenCalledTimes(1)
    expect(api.isStuck()).toBe(false)
  })

  it('处于跟随态时 deps 变化贴底，滚到容器自身 scrollHeight', () => {
    const { rerender } = render(<Harness deps={[1]} />)
    expect(scrollTo).toHaveBeenCalledTimes(1)
    setGeometry(api.containerRef.current!, { scrollHeight: 800, scrollTop: 0, clientHeight: 600 })
    rerender(<Harness deps={[2]} />)
    expect(scrollTo).toHaveBeenCalledTimes(2)
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 800, behavior: 'smooth' })
  })

  it('stick() 立即贴底并恢复跟随', () => {
    render(<Harness />)
    setGeometry(api.containerRef.current!, { scrollHeight: 500, scrollTop: 100, clientHeight: 360 })
    act(() => api.onScroll({} as never))
    expect(api.isStuck()).toBe(false)
    expect(scrollTo).toHaveBeenCalledTimes(1)

    act(() => api.stick())
    expect(api.isStuck()).toBe(true)
    expect(scrollTo).toHaveBeenCalledTimes(2)
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 500, behavior: 'smooth' })
  })

  it('自定义 threshold 参与判定', () => {
    render(<Harness threshold={50} />)
    const el = api.containerRef.current!
    setGeometry(el, { scrollHeight: 500, scrollTop: 100, clientHeight: 370 })
    act(() => api.onScroll({} as never))
    expect(api.isStuck()).toBe(true) // 距底 30 < 50

    setGeometry(el, { scrollHeight: 500, scrollTop: 100, clientHeight: 340 })
    act(() => api.onScroll({} as never))
    expect(api.isStuck()).toBe(false) // 距底 60 ≥ 50
  })

  it('默认阈值 24：距底 23 跟随 / 24 不跟随', () => {
    render(<Harness />)
    const el = api.containerRef.current!
    setGeometry(el, { scrollHeight: 100, scrollTop: 30, clientHeight: 47 })
    act(() => api.onScroll({} as never))
    expect(api.isStuck()).toBe(true)

    setGeometry(el, { scrollHeight: 100, scrollTop: 30, clientHeight: 46 })
    act(() => api.onScroll({} as never))
    expect(api.isStuck()).toBe(false)
  })
})
