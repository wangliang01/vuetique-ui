<script setup lang="ts">
/**
 * Demo —— 文档里的示例卡片：预览 + 原地展开源码（样式对齐 AppCardCode）。
 */
import { computed, onMounted, ref, watch, watchEffect, type Component } from 'vue'
import { useData } from 'vitepress'
import { getSingletonHighlighter, type Highlighter } from 'shiki'

const props = withDefaults(
  defineProps<{
    /** 相对 docs/demos 的路径（可不带 .vue），如 "switch/basic" */
    src: string
    /** 卡片标题 */
    title?: string
    /** 是否默认展开源码，默认 false */
    open?: boolean
    /** 预览区背景：default 跟随文档；dark 固定深色底色 */
    bg?: 'default' | 'dark'
  }>(),
  { open: false, bg: 'default' }
)

const modules = import.meta.glob('../../../demos/**/*.vue', { eager: true }) as Record<
  string,
  { default: Component }
>
const sources = import.meta.glob('../../../demos/**/*.vue', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>

const cleanPath = computed(() => props.src.replace(/^\/+/, '').replace(/\.vue$/, ''))
const key = computed(() => `../../../demos/${cleanPath.value}.vue`)

const demo = computed(() => modules[key.value]?.default)
const code = computed(() => sources[key.value] ?? '')

const showCode = ref(props.open)
const lang = ref<'ts' | 'js'>('ts')
const copied = ref(false)
const highlighted = ref('')

const currentCode = computed(() =>
  lang.value === 'ts'
    ? code.value.replace('<script setup>', '<script setup lang="ts">')
    : code.value
)

let highlighter: Promise<Highlighter> | null = null

async function renderCode() {
  if (!showCode.value || !currentCode.value) return
  if (!highlighter) {
    highlighter = getSingletonHighlighter({ themes: ['dracula'], langs: ['vue'] })
  }
  const h = await highlighter
  highlighted.value = h.codeToHtml(currentCode.value.replace(/\s+$/, ''), {
    lang: 'vue',
    theme: 'dracula'
  })
}

watch(
  [showCode, currentCode],
  () => {
    renderCode()
  },
  { immediate: true }
)

// 跟随 VitePress 的亮 / 暗切换：暗色时给预览区挂 .vt-theme-dark，demo 里的组件才用暗色令牌。
const { isDark } = useData()
const preview = ref<HTMLElement>()
onMounted(() => {
  watchEffect(() => {
    preview.value?.classList.toggle('vt-theme-dark', isDark.value)
  })
})

async function copyCode() {
  try {
    await navigator.clipboard.writeText(currentCode.value)
    copied.value = true
    setTimeout(() => (copied.value = false), 1600)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="vt-demo" :class="{ 'is-code-open': showCode }" :data-bg="bg">
    <div class="vt-demo__header">
      <div class="vt-demo__heading">
        <div v-if="title" class="vt-demo__title">{{ title }}</div>
        <div v-if="$slots.default" class="vt-demo__desc"><slot /></div>
      </div>

      <button
        type="button"
        class="vt-demo__action vt-demo__toggle"
        :class="{ 'is-active': showCode }"
        :data-tip="showCode ? '收起代码' : '查看代码'"
        :aria-label="showCode ? '收起代码' : '查看代码'"
        :aria-expanded="showCode"
        @click="showCode = !showCode"
      >
        <svg viewBox="0 0 16 16" width="18" height="18" fill="none" aria-hidden="true">
          <path
            d="m5.5 4.5-3.5 3.5 3.5 3.5m5-7 3.5 3.5-3.5 3.5"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    <div ref="preview" class="vt-demo__preview">
      <div class="vt-demo__canvas">
        <component :is="demo" v-if="demo" />
        <p v-else class="vt-demo__error">未找到示例文件：{{ src }}</p>
      </div>
    </div>

    <Transition name="vt-demo-expand">
      <div v-show="showCode" class="vt-demo__source">
        <div class="vt-demo__source-toolbar">
          <div class="vt-demo__langs" role="group" aria-label="代码语言">
            <button
              type="button"
              class="vt-demo__lang"
              :class="{ 'is-active': lang === 'ts' }"
              aria-label="TypeScript"
              :aria-pressed="lang === 'ts'"
              @click="lang = 'ts'"
            >
              TS
            </button>
            <button
              type="button"
              class="vt-demo__lang"
              :class="{ 'is-active': lang === 'js' }"
              aria-label="JavaScript"
              :aria-pressed="lang === 'js'"
              @click="lang = 'js'"
            >
              JS
            </button>
          </div>
        </div>

        <div class="vt-demo__source-body">
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div class="vt-demo__code" v-html="highlighted" />
          <button
            type="button"
            class="vt-demo__copy"
            :class="{ 'is-copied': copied }"
            :aria-label="copied ? '已复制' : '复制代码'"
            :data-tip="copied ? '已复制' : '复制代码'"
            @click="copyCode"
          >
            <svg
              v-if="!copied"
              viewBox="0 0 16 16"
              width="16"
              height="16"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="5.25"
                y="5.25"
                width="8"
                height="8.5"
                rx="1.5"
                stroke="currentColor"
                stroke-width="1.5"
              />
              <path
                d="M3.25 10.75a1.5 1.5 0 0 1-1-1.4V3.75a1.5 1.5 0 0 1 1.5-1.5h5.6c.62 0 1.15.38 1.38.92"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
              />
            </svg>
            <svg v-else viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
              <path
                d="m3.5 8.5 3 3 6-6.5"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>
