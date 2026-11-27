export interface ToolInvocation<TInput = unknown, TOutput = unknown> {
  /** 工具调用 id：start / end / error 事件靠它合并到同一条记录 */
  toolCallId: string
  toolName: string
  input?: TInput
  status: 'running' | 'done' | 'error'
  output?: TOutput
  errorText?: string
}

/**
 * 聊天流事件。delta 只进 pending（消费方按 50ms 调度 flushDue）；tool 按
 * toolCallId 合并；done / error 终态化并删桶。assistantMessageId 可选，原样存桶。
 */
export type ChatStreamEvent<TInput = unknown, TOutput = unknown> =
  | {
      type: 'delta'
      conversationId: string
      kind: 'text' | 'reasoning'
      delta: string
      assistantMessageId?: string
    }
  | {
      type: 'tool'
      conversationId: string
      toolCallId: string
      toolName: string
      phase: 'start' | 'end' | 'error'
      input?: TInput
      output?: TOutput
      errorText?: string
      assistantMessageId?: string
    }
  | {
      type: 'done'
      conversationId: string
      content: string
      reasoning?: string
      assistantMessageId?: string
    }
  | {
      type: 'error'
      conversationId: string
      error: string
      assistantMessageId?: string
    }

export interface ChatStreamState<TInput = unknown, TOutput = unknown> {
  /** 消费方关联消息列表用；reducer 不读它 */
  assistantMessageId?: string
  content: string
  reasoning: string
  tools: ToolInvocation<TInput, TOutput>[]
  /** 待 flush 的增量；不参与渲染 */
  pending: { kind: 'text' | 'reasoning'; delta: string }[]
}

/** reducer 持有的全部状态：按 conversationId 分桶 */
export type ChatStreamMap<TInput, TOutput> = Record<string, ChatStreamState<TInput, TOutput>>

type TerminalEvent<TInput, TOutput> = Extract<
  ChatStreamEvent<TInput, TOutput>,
  { type: 'done' | 'error' }
>
type ToolEvent<TInput, TOutput> = Extract<ChatStreamEvent<TInput, TOutput>, { type: 'tool' }>

function emptyState<TInput, TOutput>(): ChatStreamState<TInput, TOutput> {
  return { content: '', reasoning: '', tools: [], pending: [] }
}

/** 事件携带 assistantMessageId 时原样存桶；缺省或同值时保持原引用 */
function storeAssistantMessageId<TInput, TOutput>(
  state: ChatStreamState<TInput, TOutput>,
  assistantMessageId: string | undefined,
): ChatStreamState<TInput, TOutput> {
  if (assistantMessageId === undefined || state.assistantMessageId === assistantMessageId) return state
  return { ...state, assistantMessageId }
}

/** 把 pending 按 kind 拼进 content / reasoning 并清空；无 pending 时返回原引用 */
function flushPending<TInput, TOutput>(
  state: ChatStreamState<TInput, TOutput>,
): ChatStreamState<TInput, TOutput> {
  if (state.pending.length === 0) return state
  let text = ''
  let reasoning = ''
  for (const chunk of state.pending) {
    if (chunk.kind === 'text') text += chunk.delta
    else reasoning += chunk.delta
  }
  return {
    ...state,
    content: state.content + text,
    reasoning: state.reasoning + reasoning,
    pending: [],
  }
}

/** running 工具标 error「已中断」；无 running 时返回原数组引用 */
function finalizeRunningTools<TInput, TOutput>(
  tools: ToolInvocation<TInput, TOutput>[],
): ToolInvocation<TInput, TOutput>[] {
  if (!tools.some((tool) => tool.status === 'running')) return tools
  return tools.map((tool) =>
    tool.status === 'running' ? { ...tool, status: 'error', errorText: '已中断' } : tool,
  )
}

/** tool 事件按 toolCallId 合并：start 追加 running，end / error 命中更新、未命中防御追加终态 */
function mergeInvocation<TInput, TOutput>(
  tools: ToolInvocation<TInput, TOutput>[],
  event: ToolEvent<TInput, TOutput>,
): ToolInvocation<TInput, TOutput>[] {
  if (event.phase === 'start') {
    return [
      ...tools,
      { toolCallId: event.toolCallId, toolName: event.toolName, input: event.input, status: 'running' },
    ]
  }

  const index = tools.findIndex((tool) => tool.toolCallId === event.toolCallId)
  if (index === -1) {
    const record: ToolInvocation<TInput, TOutput> = {
      toolCallId: event.toolCallId,
      toolName: event.toolName,
      status: event.phase === 'end' ? 'done' : 'error',
    }
    if (event.output !== undefined) record.output = event.output
    if (event.errorText !== undefined) record.errorText = event.errorText
    return [...tools, record]
  }

  const current = tools[index]
  const next = [...tools]
  next[index] =
    event.phase === 'end'
      ? { ...current, status: 'done', output: event.output }
      : { ...current, status: 'error', errorText: event.errorText }
  return next
}

/**
 * 聊天流式状态机（纯 reducer，零 React 零订阅）：消费方自接 zustand / useReducer，
 * 并持有 50ms 批量 flush 的调度（定时器回调里调 flushDue）。所有函数不可变，
 * 无变化时返回原引用。
 */
export function createChatStreamReducer<TInput = unknown, TOutput = unknown>(): {
  /** 应用一条事件；不可变，无变化时返回原引用 */
  reduce(map: ChatStreamMap<TInput, TOutput>, event: ChatStreamEvent<TInput, TOutput>): ChatStreamMap<TInput, TOutput>
  /** 把指定会话到期的 pending 并入 content / reasoning；消费方在定时器回调里调 */
  flushDue(map: ChatStreamMap<TInput, TOutput>, conversationIds: readonly string[]): ChatStreamMap<TInput, TOutput>
  /** 终态：done / error 后取回该会话的最终 content / reasoning / tools（running 已标 error） */
  finalize(state: ChatStreamState<TInput, TOutput>, event: TerminalEvent<TInput, TOutput>): ChatStreamState<TInput, TOutput>
} {
  const finalize = (
    state: ChatStreamState<TInput, TOutput>,
    event: TerminalEvent<TInput, TOutput>,
  ): ChatStreamState<TInput, TOutput> => {
    const flushed = flushPending(state)
    const tools = finalizeRunningTools(flushed.tools)
    const content = event.type === 'done' ? event.content : flushed.content
    const reasoning =
      event.type === 'done' ? (event.reasoning ?? flushed.reasoning) : flushed.reasoning
    if (
      flushed === state &&
      tools === state.tools &&
      content === state.content &&
      reasoning === state.reasoning
    ) {
      return state
    }
    return { ...flushed, content, reasoning, tools }
  }

  return {
    finalize,

    reduce(map, event) {
      const { conversationId } = event

      if (event.type === 'delta') {
        const base = storeAssistantMessageId(
          map[conversationId] ?? emptyState<TInput, TOutput>(),
          event.assistantMessageId,
        )
        return {
          ...map,
          [conversationId]: {
            ...base,
            pending: [...base.pending, { kind: event.kind, delta: event.delta }],
          },
        }
      }

      const bucket = map[conversationId]
      if (!bucket) return map

      if (event.type === 'tool') {
        const withId = storeAssistantMessageId(bucket, event.assistantMessageId)
        return {
          ...map,
          [conversationId]: { ...withId, tools: mergeInvocation(withId.tools, event) },
        }
      }

      finalize(bucket, event)
      const next = { ...map }
      delete next[conversationId]
      return next
    },

    flushDue(map, conversationIds) {
      let next: ChatStreamMap<TInput, TOutput> | undefined
      for (const conversationId of conversationIds) {
        const bucket = map[conversationId]
        if (!bucket || bucket.pending.length === 0) continue
        next ??= { ...map }
        next[conversationId] = flushPending(bucket)
      }
      return next ?? map
    },
  }
}
