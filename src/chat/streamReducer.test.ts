import { describe, expect, it } from 'vitest'
import {
  createChatStreamReducer,
  type ChatStreamEvent,
  type ChatStreamMap,
  type ChatStreamState,
} from './streamReducer'

type Event = ChatStreamEvent

const reducer = createChatStreamReducer()

function bucket(partial: Partial<ChatStreamState> = {}): ChatStreamState {
  return {
    content: '',
    reasoning: '',
    tools: [],
    pending: [],
    ...partial,
  }
}

describe('delta', () => {
  it('未知 cid 自动建桶，增量只进 pending（content 不变），assistantMessageId 原样存桶', () => {
    const next = reducer.reduce(
      {},
      { type: 'delta', conversationId: 'c1', kind: 'text', delta: '你好', assistantMessageId: 'a1' },
    )
    expect(next.c1).toEqual({
      assistantMessageId: 'a1',
      content: '',
      reasoning: '',
      tools: [],
      pending: [{ kind: 'text', delta: '你好' }],
    })
  })

  it('同 cid 累计 pending，原 map 与原桶不被修改', () => {
    const first = reducer.reduce(
      {},
      { type: 'delta', conversationId: 'c1', kind: 'text', delta: 'a' },
    )
    const second = reducer.reduce(
      first,
      { type: 'delta', conversationId: 'c1', kind: 'reasoning', delta: 'b' },
    )
    expect(second.c1.pending).toEqual([
      { kind: 'text', delta: 'a' },
      { kind: 'reasoning', delta: 'b' },
    ])
    expect(second.c1.content).toBe('')
    expect(first.c1.pending).toEqual([{ kind: 'text', delta: 'a' }])
  })

  it('后续 delta 不带 assistantMessageId 时不清空已存值', () => {
    const first = reducer.reduce(
      {},
      { type: 'delta', conversationId: 'c1', kind: 'text', delta: 'a', assistantMessageId: 'a1' },
    )
    const second = reducer.reduce(first, {
      type: 'delta',
      conversationId: 'c1',
      kind: 'text',
      delta: 'b',
    })
    expect(second.c1.assistantMessageId).toBe('a1')
  })
})

describe('flushDue', () => {
  it('按会话把 text / reasoning 拼接进 content / reasoning 并清空 pending', () => {
    const map = {
      c1: bucket({
        content: '已',
        reasoning: '思',
        pending: [
          { kind: 'text', delta: '流' },
          { kind: 'reasoning', delta: '考' },
          { kind: 'text', delta: '式' },
        ],
      }),
      c2: bucket({ pending: [{ kind: 'text', delta: '二' }] }),
    }
    const next = reducer.flushDue(map, ['c1', 'c2'])
    expect(next.c1.content).toBe('已流式')
    expect(next.c1.reasoning).toBe('思考')
    expect(next.c1.pending).toEqual([])
    expect(next.c2.content).toBe('二')
    expect(map.c1.content).toBe('已')
    expect(map.c1.pending).toHaveLength(3)
  })

  it('只处理传入的会话，未列入的桶保持原引用', () => {
    const map = {
      c1: bucket({ pending: [{ kind: 'text', delta: 'a' }] }),
      c2: bucket({ pending: [{ kind: 'text', delta: 'b' }] }),
    }
    const next = reducer.flushDue(map, ['c1'])
    expect(next.c1.content).toBe('a')
    expect(next.c2).toBe(map.c2)
    expect(next.c2.pending).toHaveLength(1)
  })

  it('pending 为空 / cid 不存在时返回原引用', () => {
    const map = { c1: bucket() }
    expect(reducer.flushDue(map, ['c1'])).toBe(map)
    expect(reducer.flushDue(map, ['nope'])).toBe(map)
  })
})

describe('tool', () => {
  it('start 追加 running 记录，原数组不被修改', () => {
    const map = { c1: bucket({ assistantMessageId: 'a1' }) }
    const next = reducer.reduce(map, {
      type: 'tool',
      conversationId: 'c1',
      toolCallId: 't1',
      toolName: 'search',
      phase: 'start',
      input: 'q',
    })
    expect(next.c1.tools).toEqual([
      { toolCallId: 't1', toolName: 'search', input: 'q', status: 'running' },
    ])
    expect(map.c1.tools).toEqual([])
  })

  it('end / error 按 toolCallId 命中合并，保留 input 等其他字段', () => {
    let map: ChatStreamMap<unknown, unknown> = {
      c1: bucket({
        tools: [
          { toolCallId: 't1', toolName: 'a', input: 'in', status: 'running' },
          { toolCallId: 't2', toolName: 'b', status: 'running' },
        ],
      }),
    }
    map = reducer.reduce(map, {
      type: 'tool',
      conversationId: 'c1',
      toolCallId: 't2',
      toolName: 'b',
      phase: 'end',
      output: 'ok',
    })
    expect(map.c1.tools).toEqual([
      { toolCallId: 't1', toolName: 'a', input: 'in', status: 'running' },
      { toolCallId: 't2', toolName: 'b', status: 'done', output: 'ok' },
    ])

    map = reducer.reduce(map, {
      type: 'tool',
      conversationId: 'c1',
      toolCallId: 't1',
      toolName: 'a',
      phase: 'error',
      errorText: 'boom',
    })
    expect(map.c1.tools[0]).toEqual({
      toolCallId: 't1',
      toolName: 'a',
      input: 'in',
      status: 'error',
      errorText: 'boom',
    })
  })

  it('end / error 未命中 start 时防御追加终态记录', () => {
    const map = { c1: bucket() }
    const next = reducer.reduce(map, {
      type: 'tool',
      conversationId: 'c1',
      toolCallId: 't9',
      toolName: 'x',
      phase: 'end',
      output: 'out',
    })
    expect(next.c1.tools).toEqual([{ toolCallId: 't9', toolName: 'x', status: 'done', output: 'out' }])

    const errored = reducer.reduce(next, {
      type: 'tool',
      conversationId: 'c1',
      toolCallId: 't10',
      toolName: 'y',
      phase: 'error',
      errorText: 'bad',
    })
    expect(errored.c1.tools[1]).toEqual({
      toolCallId: 't10',
      toolName: 'y',
      status: 'error',
      errorText: 'bad',
    })
  })

  it('未知 cid 返回原引用', () => {
    const map = { c1: bucket() }
    const event: Event = {
      type: 'tool',
      conversationId: 'nope',
      toolCallId: 't1',
      toolName: 'x',
      phase: 'start',
    }
    expect(reducer.reduce(map, event)).toBe(map)
  })

  it('携带 assistantMessageId 时原样存桶，原 map 不被修改', () => {
    const map = { c1: bucket() }
    const next = reducer.reduce(map, {
      type: 'tool',
      conversationId: 'c1',
      toolCallId: 't1',
      toolName: 'x',
      phase: 'start',
      assistantMessageId: 'a1',
    })
    expect(next.c1.assistantMessageId).toBe('a1')
    expect(map.c1.assistantMessageId).toBeUndefined()
  })
})

describe('done', () => {
  it('finalize：flush → content 权威覆盖 → reasoning 缺省保留累计 → running 标「已中断」', () => {
    const state = bucket({
      content: '已',
      reasoning: '思',
      pending: [
        { kind: 'text', delta: '流' },
        { kind: 'reasoning', delta: '考' },
      ],
      tools: [
        { toolCallId: 't1', toolName: 'a', status: 'running' },
        { toolCallId: 't2', toolName: 'b', status: 'done', output: 'ok' },
      ],
    })
    const final = reducer.finalize(state, {
      type: 'done',
      conversationId: 'c1',
      content: '最终',
      assistantMessageId: 'a1',
    })
    expect(final).toEqual({
      content: '最终',
      reasoning: '思考',
      tools: [
        { toolCallId: 't1', toolName: 'a', status: 'error', errorText: '已中断' },
        { toolCallId: 't2', toolName: 'b', status: 'done', output: 'ok' },
      ],
      pending: [],
    })
    expect(state.content).toBe('已')
    expect(state.pending).toHaveLength(2)
    expect(state.tools[0].status).toBe('running')
  })

  it('done 带 reasoning 时覆盖累计值', () => {
    const state = bucket({ reasoning: '旧', pending: [{ kind: 'reasoning', delta: '增' }] })
    const final = reducer.finalize(state, {
      type: 'done',
      conversationId: 'c1',
      content: '',
      reasoning: '新',
    })
    expect(final.content).toBe('')
    expect(final.reasoning).toBe('新')
    expect(final.tools).toEqual([])
  })

  it('空内容且无 tool 的终值：content 为空、tools 为空（消费方据此删占位）', () => {
    const final = reducer.finalize(bucket(), { type: 'done', conversationId: 'c1', content: '' })
    expect(final).toEqual({ content: '', reasoning: '', tools: [], pending: [] })
  })

  it('reduce 删桶，其他会话保持原引用', () => {
    const map = { c1: bucket({ content: 'x' }), c2: bucket({ content: 'y' }) }
    const next = reducer.reduce(map, { type: 'done', conversationId: 'c1', content: '终' })
    expect(next).not.toHaveProperty('c1')
    expect(next.c2).toBe(map.c2)
    expect(map.c1).toBeDefined()
  })

  it('未知 cid 返回原引用', () => {
    const map = { c1: bucket() }
    expect(reducer.reduce(map, { type: 'done', conversationId: 'nope', content: '' })).toBe(map)
  })
})

describe('error', () => {
  it('finalize：flush 保留已流出 content（不替换），running 标「已中断」', () => {
    const state = bucket({
      content: '部分',
      pending: [{ kind: 'text', delta: '增量' }],
      reasoning: '思',
      tools: [{ toolCallId: 't1', toolName: 'a', status: 'running' }],
    })
    const final = reducer.finalize(state, {
      type: 'error',
      conversationId: 'c1',
      error: 'boom',
    })
    expect(final).toEqual({
      content: '部分增量',
      reasoning: '思',
      tools: [{ toolCallId: 't1', toolName: 'a', status: 'error', errorText: '已中断' }],
      pending: [],
    })
    expect(state.content).toBe('部分')
    expect(state.pending).toHaveLength(1)
  })

  it('reduce 删桶，其他会话保持原引用', () => {
    const map = { c1: bucket({ content: 'x' }), c2: bucket() }
    const next = reducer.reduce(map, { type: 'error', conversationId: 'c1', error: 'boom' })
    expect(next).not.toHaveProperty('c1')
    expect(next.c2).toBe(map.c2)
    expect(map.c1).toBeDefined()
  })

  it('未知 cid 返回原引用', () => {
    const map = { c1: bucket() }
    expect(reducer.reduce(map, { type: 'error', conversationId: 'nope', error: 'boom' })).toBe(map)
  })
})

describe('finalize 引用稳定性', () => {
  it('无 pending 且无 running 时返回原引用（error 不改内容）', () => {
    const state = bucket({ content: 'x' })
    expect(
      reducer.finalize(state, { type: 'error', conversationId: 'c1', error: 'e' }),
    ).toBe(state)
  })
})
