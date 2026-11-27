import type { FC, KeyboardEvent, ReactNode, TextareaHTMLAttributes } from 'react'
import { Button } from './Button'
import { Textarea } from './Textarea'
import { cn } from '../../cn'

export interface ChatComposerLabels {
  /** 发送按钮文案，默认「发送」 */
  send: string
  /** 停止按钮文案，默认「停止」 */
  stop: string
}

export interface ChatComposerProps {
  /** 受控文本 */
  value: string
  onValueChange: (value: string) => void
  /** Enter 提交；收到 trim 后文本，空串不触发 */
  onSubmit: (text: string) => void
  /** true 时显示「停止」替代「发送」 */
  /** true 时显示「停止」替代「发送」；不拦截 Enter（流式中提交的语义由消费方在 onSubmit 决定） */
  busy?: boolean
  /** busy 时点击「停止」 */
  onStop?: () => void
  /** 整体禁用（无会话 / 未选模型） */
  disabled?: boolean
  placeholder?: string
  /** 提示行（快捷键说明等），渲染在输入框下方 */
  hint?: ReactNode
  /** 透传给原生 textarea（aria-label / id / autoFocus 等）；value / onChange / onKeyDown 由组件接管 */
  textareaProps?: TextareaHTMLAttributes<HTMLTextAreaElement>
  /** 文案覆盖，默认简体中文（同 Pagination / FilterBar 模式） */
  labels?: Partial<ChatComposerLabels>
}

const DEFAULT_LABELS: ChatComposerLabels = {
  send: '发送',
  stop: '停止',
}

/**
 * 聊天输入件：受控 textarea（dense 单行起步，超出滚动）+ 发送/停止按钮 + 可选提示行。
 * Enter 提交、Shift+Enter 换行、IME 合成中不提交；disabled 时 Enter 不触发；busy 只换按钮
 * 不拦截 Enter（排队发送还是执行命令由消费方在 onSubmit 里决定）。
 * 组件不持有文本，value / onValueChange 全由消费方控制。
 */
export const ChatComposer: FC<ChatComposerProps> = function ChatComposer({
  value,
  onValueChange,
  onSubmit,
  busy = false,
  onStop,
  disabled = false,
  placeholder,
  hint,
  textareaProps,
  labels,
}) {
  const l = { ...DEFAULT_LABELS, ...labels }

  const submit = () => {
    const text = value.trim()
    if (text) onSubmit(text)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    if (disabled) return
    submit()
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start gap-2">
        <Textarea
          {...textareaProps}
          dense
          rows={1}
          className={cn('min-h-11 max-h-48 flex-1', textareaProps?.className)}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
        />
        {busy ? (
          <Button type="button" variant="secondary" onClick={onStop}>
            {l.stop}
          </Button>
        ) : (
          <Button
            type="button"
            variant="primary"
            disabled={disabled || value.trim().length === 0}
            onClick={submit}
          >
            {l.send}
          </Button>
        )}
      </div>
      {hint ? <div className="text-xs text-fg-subtle">{hint}</div> : null}
    </div>
  )
}
