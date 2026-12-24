import { deriveTheme, type DerivedTheme, type ThemePalette } from './derive'

const STYLE_SELECTOR = 'style[data-vt-theme]'

export interface ApplyThemeOptions {
  /** 注入 <style data-vt-theme> 时的 CSP nonce */
  nonce?: string
}

function declarations(palette: ThemePalette): string {
  return [
    `--vt-color-primary:${palette.primary}`,
    `--vt-color-primary-hover:${palette.hover}`,
    `--vt-color-primary-active:${palette.active}`,
    `--vt-color-primary-soft:${palette.soft}`,
    `--vt-color-on-primary:${palette.onPrimary}`,
    `--vt-color-focus-ring:${palette.focusRing}`
  ].join(';')
}

/**
 * 生成注入用的 CSS 文本：选择器与 tokens.css 完全相同、优先级相同，
 * 靠注入的 <style> 排在文档末尾后写覆盖；暗色规则放在亮色规则之后，
 * 所以 <html class="vt-theme-dark"> 取暗色值，暗色容器内的 .vt-theme-light 仍能取回亮色值。
 */
export function themeToCss(derived: DerivedTheme): string {
  return (
    `:root,.vt-theme-light,[data-vt-theme='light']{${declarations(derived.light)}}` +
    `.vt-theme-dark,[data-vt-theme='dark']{${declarations(derived.dark)}}`
  )
}

/**
 * 把主题落到 DOM（无 document 时跳过，SSR 安全）：
 *   - color 为 null：移除注入的 <style data-vt-theme>，回到默认皮肤自带的默认主题
 *   - color 为 #rgb / #rrggbb：派生亮 / 暗两套品牌令牌，写入（或更新）单个 <style data-vt-theme>
 * 不写 <html> 内联变量，否则会压过 .vt-theme-dark 等主题类的级联。
 */
export function applyTheme(color: string | null, options: ApplyThemeOptions = {}): void {
  if (typeof document === 'undefined') return

  const existing = document.head.querySelector<HTMLStyleElement>(STYLE_SELECTOR)

  if (color === null) {
    existing?.remove()
    return
  }

  const derived = deriveTheme(color)
  if (!derived) {
    console.warn(`[vuetique] 无效的主题色 "${color}"：仅支持 #rgb 与 #rrggbb，已忽略`)
    return
  }

  const el = existing ?? document.createElement('style')
  if (!existing) {
    el.setAttribute('data-vt-theme', '')
    document.head.appendChild(el)
  }
  if (options.nonce) el.setAttribute('nonce', options.nonce)
  el.textContent = themeToCss(derived)
}
