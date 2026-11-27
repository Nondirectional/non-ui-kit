import { memo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { cn } from '../../cn'

export interface MarkdownProps {
  /** Markdown 源文本（GFM 子集：表格 / 任务列表 / 删除线 / 自动链接） */
  content: string
  /** true 时在末尾渲染闪烁光标（流式进行中），aria-hidden */
  streaming?: boolean
  /** 只追加布局类 */
  className?: string
}

/**
 * Markdown 渲染件：GFM + 代码高亮（rehype-highlight 默认 detect=false，代码块需标注语言）。
 * 排版样式不随 JS 走，消费方需自行 `@import '@non/ui/markdown.css'`；
 * highlight.js 主题 CSS（如 github-dark）同样由消费方自引。
 *
 * memo 包裹：流式期间只有正在流的那条消息重解析，历史消息同 props 跳过渲染。
 * 不提供 forwardRef——react-markdown 根节点不可控，无稳定 DOM 句柄可暴露。
 */
export const Markdown = memo(function Markdown({ content, streaming = false, className }: MarkdownProps) {
  return (
    <div className={cn('markdown-body', className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
        {content}
      </ReactMarkdown>
      {streaming ? <span className="streaming-cursor" aria-hidden /> : null}
    </div>
  )
})
