import { IconMoon, IconMonitor, IconSun } from '../../icons'
import { useTheme } from '../../theme/useTheme'
import type { ThemeSetting } from '../../theme/useTheme'
import { IconButton } from './IconButton'

export interface ThemeToggleLabels {
  /** 前缀文案，默认「主题」 */
  theme?: string
  light?: string
  dark?: string
  system?: string
}

interface ThemeToggleProps {
  /** localStorage 键，默认 'theme'（多应用同域时传独立 key） */
  storageKey?: string
  /** 三态文案覆盖（i18n） */
  labels?: ThemeToggleLabels
  /** 按钮尺寸，默认 md */
  size?: 'sm' | 'md'
  className?: string
}

const CYCLE: ThemeSetting[] = ['light', 'dark', 'system']
const ICONS = { light: IconSun, dark: IconMoon, system: IconMonitor } as const

const DEFAULT_LABELS: Required<ThemeToggleLabels> = {
  theme: '主题',
  light: '浅色',
  dark: '深色',
  system: '跟随系统',
}

/**
 * 主题三态切换按钮：浅色 → 深色 → 跟随系统 循环，图标反映当前档位，
 * aria-label / title 提示下一档。内部复用 useTheme(storageKey) 与 IconButton，
 * 消费方只需挂在布局里（配合根部 TooltipProvider 可按需加 tooltip）。
 */
export function ThemeToggle({ storageKey, labels, size = 'md', className }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme(storageKey)
  const text = { ...DEFAULT_LABELS, ...labels }
  const currentIndex = CYCLE.indexOf(theme)
  const next = CYCLE[(currentIndex + 1) % CYCLE.length]
  const Icon = ICONS[theme]
  const label = `${text.theme}：${text[theme]}（点击切换为${text[next]}）`

  return (
    <IconButton
      aria-label={label}
      title={label}
      size={size}
      variant="ghost"
      className={className}
      onClick={() => setTheme(next)}
    >
      <Icon size={16} />
    </IconButton>
  )
}
