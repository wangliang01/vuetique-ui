<script setup lang="ts">
/**
 * VtBreadcrumbs —— 面包屑导航（对齐 Vuetify VBreadcrumbs 的常用子集 + Vuetique 默认主题 外观）。
 *
 * 覆盖 管理后台模板用法：items 数组（字符串或 { title, href, to, disabled, class }）、
 * divider（默认 '/'）、activeClass、bgColor，以及 #item / #divider 插槽。
 * 语义结构：nav[aria-label] > ol > li；最后一项标记 aria-current="page"（同时落在 li 与内部链接上）。
 * to 为字符串时作为 href；为路由对象（如 { name } / { path, query }）时用全局 $router 解析并点击跳转。
 * 样式见 styles/navigation-drawer.css，只认 data-vt-part / data-* 钩子与 --vt-* 令牌。
 */
import { computed, getCurrentInstance, useAttrs, type CSSProperties } from 'vue'

defineOptions({ name: 'VtBreadcrumbs', inheritAttrs: false })

interface BreadcrumbItem {
  title?: string | number
  href?: string
  to?: string | Record<string, unknown>
  disabled?: boolean
  class?: string | string[] | Record<string, boolean>
}

type BreadcrumbEntry = string | number | BreadcrumbItem

interface NormalizedEntry {
  item: BreadcrumbItem
  raw: BreadcrumbEntry
}

interface RouterLike {
  resolve(to: unknown): { href?: string }
  push(to: unknown): unknown
}

const props = withDefaults(
  defineProps<{
    /** 面包屑条目：字符串，或 { title, href?, to?, disabled?, class? } */
    items?: BreadcrumbEntry[]
    /** 分隔符文本，默认 '/' */
    divider?: string
    /** 最后一项（当前页）附加的类名 */
    activeClass?: string
    /** 背景色：语义色名（映射到 --vt-color-*）或任意 CSS 颜色 */
    bgColor?: string
    /** 导航地标的 aria-label，默认 'Breadcrumb'（也可直接传 aria-label 属性） */
    ariaLabel?: string
  }>(),
  {
    items: () => [],
    divider: '/',
    activeClass: undefined,
    bgColor: undefined,
    ariaLabel: undefined
  }
)

const SEMANTIC_COLORS = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error']
const CSS_COLOR_RE = /^(#|var\(--|(rgb|hsl)a?\()/i

const attrs = useAttrs()
const instance = getCurrentInstance()
const router = instance?.appContext.config.globalProperties.$router as RouterLike | undefined

const entries = computed<NormalizedEntry[]>(() =>
  (props.items ?? []).map((raw) => {
    if (typeof raw === 'string' || typeof raw === 'number') {
      return { item: { title: raw }, raw }
    }
    return { item: raw ?? {}, raw }
  })
)

const resolvedAriaLabel = computed(() => {
  const attr = attrs['aria-label']
  if (typeof attr === 'string' && attr) return attr
  return props.ariaLabel || 'Breadcrumb'
})

const rootStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {}
  const bg = props.bgColor
  if (bg) {
    const name = bg.trim()
    if (SEMANTIC_COLORS.includes(name)) style.backgroundColor = `var(--vt-color-${name})`
    else if (CSS_COLOR_RE.test(name) || /^[a-z]+$/i.test(name)) style.backgroundColor = name
    else style.backgroundColor = `var(--vt-color-${name})`
  }
  return style
})

function resolveHref(item: BreadcrumbItem): string | undefined {
  if (item.href) return item.href
  const to = item.to
  if (!to) return undefined
  if (typeof to === 'string') return to
  if (typeof to === 'object') {
    if (typeof to.path === 'string') return to.path
    if (router) {
      try {
        return router.resolve(to).href
      } catch {
        return undefined
      }
    }
  }
  return undefined
}

function navigate(event: MouseEvent, item: BreadcrumbItem): void {
  if (item.disabled) {
    event.preventDefault()
    return
  }
  if (!item.to || !router) return
  if (event.defaultPrevented || event.button !== 0) return
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  void router.push(item.to)
}
</script>

<template>
  <nav
    v-bind="attrs"
    class="vt-breadcrumbs"
    data-vt-part="breadcrumbs"
    :aria-label="resolvedAriaLabel"
    :style="rootStyle"
  >
    <ol class="vt-breadcrumbs__list" data-vt-part="breadcrumbs-list">
      <template v-for="(entry, index) in entries" :key="index">
        <li
          class="vt-breadcrumbs__item"
          :class="[entry.item.class, index === entries.length - 1 ? activeClass : undefined]"
          data-vt-part="breadcrumbs-item"
          :data-active="index === entries.length - 1 ? '' : undefined"
          :data-disabled="entry.item.disabled ? '' : undefined"
          :aria-current="index === entries.length - 1 ? 'page' : undefined"
        >
          <slot
            name="item"
            :item="entry.item"
            :index="index"
            :raw="entry.raw"
            :is-last="index === entries.length - 1"
          >
            <a
              v-if="resolveHref(entry.item)"
              class="vt-breadcrumbs__link"
              data-vt-part="breadcrumbs-link"
              :href="resolveHref(entry.item)"
              :aria-current="index === entries.length - 1 ? 'page' : undefined"
              :aria-disabled="entry.item.disabled ? 'true' : undefined"
              :tabindex="entry.item.disabled ? -1 : undefined"
              @click="navigate($event, entry.item)"
            >
              {{ entry.item.title }}
            </a>
            <span
              v-else
              class="vt-breadcrumbs__text"
              data-vt-part="breadcrumbs-text"
              :aria-current="index === entries.length - 1 ? 'page' : undefined"
            >
              {{ entry.item.title }}
            </span>
          </slot>
        </li>
        <li
          v-if="index < entries.length - 1"
          class="vt-breadcrumbs__divider"
          data-vt-part="breadcrumbs-divider"
          aria-hidden="true"
        >
          <slot name="divider" :item="entry.raw" :index="index">{{ divider }}</slot>
        </li>
      </template>
      <slot />
    </ol>
  </nav>
</template>
