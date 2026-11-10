import { describe, expect, it } from 'vitest'
import { diffLines } from './diff'

describe('diffLines 行级 diff', () => {
  it('完全相同：全部 ctx，无增删', () => {
    const result = diffLines('a\nb\nc', 'a\nb\nc')
    expect(result.lines.every((line) => line.type === 'ctx')).toBe(true)
    expect(result.added).toBe(0)
    expect(result.removed).toBe(0)
  })

  it('纯新增：公共前缀后追加', () => {
    const result = diffLines('a', 'a\nb')
    expect(result.lines).toEqual([
      { type: 'ctx', text: 'a' },
      { type: 'add', text: 'b' },
    ])
    expect(result.added).toBe(1)
    expect(result.removed).toBe(0)
  })

  it('纯删除：删除行在前、无新增', () => {
    const result = diffLines('a\nb', 'a')
    expect(result.lines).toEqual([
      { type: 'ctx', text: 'a' },
      { type: 'del', text: 'b' },
    ])
    expect(result.removed).toBe(1)
  })

  it('替换：del 排在 add 之前', () => {
    const result = diffLines('a\nold', 'a\nnew')
    expect(result.lines).toEqual([
      { type: 'ctx', text: 'a' },
      { type: 'del', text: 'old' },
      { type: 'add', text: 'new' },
    ])
    expect(result.added).toBe(1)
    expect(result.removed).toBe(1)
  })

  it('公共前后缀裁剪：中段变化只标记一次', () => {
    const result = diffLines('head\nx\nmid\ntail', 'head\ny\nmid\ntail')
    expect(result.lines.map((line) => line.type)).toEqual(['ctx', 'del', 'add', 'ctx', 'ctx'])
  })

  it('空串与内容：空串视为 0 行', () => {
    const added = diffLines('', 'a\nb')
    expect(added.lines).toEqual([
      { type: 'add', text: 'a' },
      { type: 'add', text: 'b' },
    ])
    expect(added.added).toBe(2)

    const removed = diffLines('a\nb', '')
    expect(removed.removed).toBe(2)

    expect(diffLines('', '').lines).toEqual([])
  })
})
