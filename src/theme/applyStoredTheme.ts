/**
 * 首屏防白闪（FOUC）：在应用 bundle 之前，按 localStorage 的主题设置给
 * `<html>` 挂 `.dark` 类。零依赖、无 React——消费方可从独立子路径
 * `@non/ui/theme/preload` 引入到 index.html 的早期 module 脚本中，
 * 避免为一次主题判断拉起整个组件库运行时。
 *
 * key 与 `useTheme` 的默认 key（'theme'）一致；逻辑与 template/index.html
 * 的内联脚本等价。localStorage 不可用（隐私模式）时保持默认亮色。
 */
export function applyStoredTheme(key = 'theme'): void {
  try {
    const value = localStorage.getItem(key)
    const dark =
      value === 'dark' ||
      ((!value || value === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.classList.toggle('dark', dark)
  } catch {
    // localStorage 不可用等异常：保持默认亮色，不阻塞启动
  }
}
