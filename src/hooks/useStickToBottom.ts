import { useCallback, useLayoutEffect, useRef } from 'react'
import type { RefObject, UIEvent } from 'react'

/** 未传 deps 时的稳定空数组：模块级常量，保证依赖引用跨渲染不变 */
const EMPTY_DEPS: readonly unknown[] = []

export interface UseStickToBottomOptions {
  /** 距底距离小于该值视为「在底部」。默认 24 */
  threshold?: number
  /** 重新跟随的触发依赖；传消息列表引用 / 首条 id 等响应式值。默认 []
   * （数组长度须在渲染间恒定，React hook 规则） */
  deps?: readonly unknown[]
}

export interface StickToBottomApi<TContainer extends HTMLElement = HTMLDivElement> {
  /** 绑定到滚动容器（泛型默认 div，`<div ref={api.containerRef}>` 可直接绑定） */
  containerRef: RefObject<TContainer | null>
  /** 绑到容器 onScroll */
  onScroll: (event: UIEvent<TContainer>) => void
  /** 立即贴底并恢复跟随（发消息 / 切会话时调） */
  stick(): void
  /** 当前是否处于跟随态（供「回到底部」按钮） */
  isStuck(): boolean
}

/** 纯函数：距底距离严格小于 threshold 即视为贴底；导出供单测与消费方复用 */
export function isNearBottom(distanceToBottom: number, threshold: number): boolean {
  return distanceToBottom < threshold
}

function distanceToBottom(el: HTMLElement | null): number {
  return el ? el.scrollHeight - el.scrollTop - el.clientHeight : 0
}

/**
 * 把容器自身滚到底。不用 `scrollIntoView`：它只滚动**祖先**以露出该元素，不会改容器
 * 自身的 scrollTop（zhiyu 原实现靠列表末尾的哨兵元素间接做到这点）。
 */
function scrollToBottom(el: HTMLElement | null): void {
  el?.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
}

/**
 * 聊天消息列表「跟随滚动」hook：与消息类型无关，只管阈值判定、跟随状态与 scrollIntoView。
 * 行为对齐 zhiyu MessageList：距底 < threshold（默认 24px）视为在底部并跟随；用户向上
 * 滚动即暂停跟随（deps 变化不再贴底），滚回底部自动恢复。「发消息 / 切会话」的判定属
 * 业务，由消费方判定为 true 时调 `stick()` 强制恢复跟随。状态全放 ref 不触发重渲染；
 * `useLayoutEffect` 在 DOM 更新后、绘制前贴底，避免闪帧。
 * 贴底用容器自身 `scrollTo({ top: scrollHeight })`，不需要底部哨兵元素。
 * 泛型 `TContainer` 默认 `HTMLDivElement`，滚动容器不是 div 时传 `<HTMLElement>` 等。
 */
export function useStickToBottom<TContainer extends HTMLElement = HTMLDivElement>(
  options?: UseStickToBottomOptions,
): StickToBottomApi<TContainer> {
  const containerRef = useRef<TContainer | null>(null)
  const stuckRef = useRef(true)
  const threshold = options?.threshold ?? 24
  const deps = options?.deps ?? EMPTY_DEPS

  const onScroll = useCallback(() => {
    stuckRef.current = isNearBottom(distanceToBottom(containerRef.current), threshold)
  }, [threshold])

  const stick = useCallback(() => {
    stuckRef.current = true
    scrollToBottom(containerRef.current)
  }, [])

  const isStuck = useCallback(() => stuckRef.current, [])

  useLayoutEffect(() => {
    if (stuckRef.current) {
      scrollToBottom(containerRef.current)
    }
  }, deps)

  return { containerRef, onScroll, stick, isStuck }
}
