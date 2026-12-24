<script setup lang="ts">
/**
 * VtPagination —— 分页导航（对齐 Vuetify 3.6.13 VPagination 的常用子集）。
 *
 * 覆盖 管理后台模板里的实际用法：length、modelValue（v-model）、totalVisible、showFirstLastPage、
 * disabled、activeColor / color、variant、size、rounded、prevIcon / nextIcon / firstIcon / lastIcon、
 * ariaLabel。页码序列、省略号、首末页 / 前后页按钮与方向键翻页对齐 Vuetify 语义；
 * 默认外观取自 Vuetique 管理后台模板 defaults.js：variant 默认 tonal，未传 activeColor 时当前页取 primary。
 * 按钮复用 VtBtn；布局与 默认主题覆写见 styles/pagination.css。
 */
import { computed, inject, nextTick, ref, type CSSProperties } from 'vue'
import { useControllableState } from '@vuetique/core'
import VtBtn from './VtBtn.vue'
import VtIcon from './VtIcon.vue'
import { dataTablePaginationDefaultsKey } from './dataTableShared'
import { defaultIcons } from '../icons'

defineOptions({ name: 'VtPagination', inheritAttrs: false })

type PaginationVariant = 'elevated' | 'flat' | 'tonal' | 'outlined' | 'text' | 'plain'
type PaginationSize = 'x-small' | 'small' | 'default' | 'large' | 'x-large'
type PaginationRounded = boolean | number | string
type PaginationNavigationEvent = 'first' | 'prev' | 'next' | 'last'
type PageToken = number | '...'

const props = withDefaults(
  defineProps<{
    /** 总页数 */
    length: number | string
    /** 当前页（v-model）；不传时为非受控，初始第 1 页 */
    modelValue?: number
    /** 最多显示的页码数量；0 表示不显示页码（只留首末页 / 前后页按钮） */
    totalVisible?: number | string
    /** 起始页码（对齐 Vuetify start） */
    start?: number | string
    /** 显示首页 / 末页按钮 */
    showFirstLastPage?: boolean
    /** 禁用全部按钮 */
    disabled?: boolean
    /** 当前页颜色；未传时取 primary（对齐 默认主题当前页默认色） */
    activeColor?: string
    /** 非当前页按钮与翻页按钮的颜色 */
    color?: string
    /** 视觉变体，默认 tonal（取自 默认主题默认值） */
    variant?: PaginationVariant
    /** 按钮尺寸 */
    size?: PaginationSize
    /** 圆角：true / 'circle' 为圆形，false / 0 为直角，支持 sm / lg / xl / pill / circle / shaped */
    rounded?: PaginationRounded
    /** 上一页图标 */
    prevIcon?: string
    /** 下一页图标 */
    nextIcon?: string
    /** 首页图标 */
    firstIcon?: string
    /** 末页图标 */
    lastIcon?: string
    /** 根导航的可访问名称 */
    ariaLabel?: string
  }>(),
  {
    modelValue: undefined,
    totalVisible: 7,
    start: 1,
    showFirstLastPage: undefined,
    disabled: false,
    activeColor: undefined,
    color: undefined,
    variant: 'tonal',
    size: 'default',
    rounded: undefined,
    prevIcon: defaultIcons.prev,
    nextIcon: defaultIcons.next,
    firstIcon: undefined,
    lastIcon: undefined,
    ariaLabel: 'Pagination Navigation'
  }
)

/** 表格插槽里的分页继承 默认主题默认值 的 VDataTable → VPagination 嵌套默认 */
const dataTableDefaults = inject(dataTablePaginationDefaultsKey, null)
const showFirstLast = computed(
  () => props.showFirstLastPage ?? dataTableDefaults?.showFirstLastPage ?? false
)
const firstIconResolved = computed(
  () => props.firstIcon ?? dataTableDefaults?.firstIcon ?? defaultIcons.first
)
const lastIconResolved = computed(
  () => props.lastIcon ?? dataTableDefaults?.lastIcon ?? defaultIcons.last
)

const emit = defineEmits<{
  'update:modelValue': [value: number]
  next: [value: number]
  prev: [value: number]
  first: [value: number]
  last: [value: number]
}>()

const [page, setPage] = useControllableState<number>({
  prop: () => props.modelValue,
  defaultProp: 1,
  onChange: (value) => emit('update:modelValue', value)
})

const rootRef = ref<HTMLElement | null>(null)

const lengthValue = computed(() => parseInt(String(props.length), 10))
const totalVisibleValue = computed(() => {
  const parsed = parseInt(String(props.totalVisible), 10)
  return Number.isNaN(parsed) ? 7 : parsed
})
const startValue = computed(() => {
  const parsed = parseInt(String(props.start), 10)
  return Number.isNaN(parsed) ? 1 : parsed
})

function createRange(length: number, start: number): number[] {
  return Array.from({ length }, (_, index) => start + index)
}

/**
 * 对齐 Vuetify VPagination 的 range 计算：
 * - 前段（当前页靠左）：[start..start+totalVisible-2, '...', length]
 * - 后段（当前页靠右）：[start, '...', length-totalVisible+start..length+start-1]
 * - 中段：[start, '...', 居中的 totalVisible-3 个页码, '...', length]
 * 边界：length 非法或 totalVisible <= 0 返回空（只留首末页 / 前后页按钮）；
 * totalVisible === 1 只保留当前页。
 */
const range = computed<PageToken[]>(() => {
  const length = lengthValue.value
  const total = totalVisibleValue.value
  const start = startValue.value
  const current = page.value

  if (length <= 0 || Number.isNaN(length) || length > Number.MAX_SAFE_INTEGER) return []
  if (total <= 0) return []
  if (total === 1) return [current]
  if (length <= total) return createRange(length, start)

  const even = total % 2 === 0
  const middle = even ? total / 2 : Math.floor(total / 2)
  const left = even ? middle : middle + 1
  const right = length - middle

  if (left - current >= 0) {
    return [...createRange(Math.max(1, total - 1), start), '...', length]
  }
  if (current - right >= (even ? 1 : 0)) {
    const rangeLength = total - 1
    const rangeStart = length - rangeLength + start
    return [start, '...', ...createRange(rangeLength, rangeStart)]
  }

  const rangeLength = Math.max(1, total - 3)
  const rangeStart = rangeLength === 1 ? current : current - Math.ceil(rangeLength / 2) + start
  return [start, '...', ...createRange(rangeLength, rangeStart), '...', length]
})

interface PaginationItem {
  key: string
  page: PageToken
  isActive: boolean
  isEllipsis: boolean
}

const items = computed<PaginationItem[]>(() =>
  range.value.map((item, index) => {
    if (typeof item === 'string') {
      return {
        key: `ellipsis-${index}`,
        page: item,
        isActive: false,
        isEllipsis: true
      }
    }
    return {
      key: `page-${item}`,
      page: item,
      isActive: item === page.value,
      isEllipsis: false
    }
  })
)

const resolvedActiveColor = computed(() => props.activeColor?.trim() || 'primary')
const inactiveColor = computed(() => props.color?.trim() || 'default')
const hasExplicitActiveColor = computed(() => Boolean(props.activeColor?.trim()))

const prevDisabled = computed(() => props.disabled || page.value <= 1)
const nextDisabled = computed(() => props.disabled || page.value >= lengthValue.value)
const pageItemDisabled = computed(() => props.disabled || lengthValue.value < 2)

const roundedAttr = computed<string | undefined>(() => {
  const rounded = props.rounded
  if (rounded === undefined) return undefined
  if (rounded === true || rounded === '') return ''
  if (rounded === false) return '0'
  return String(rounded).trim() || undefined
})

/** Vuetify rounded 关键字 → 圆角值；默认（undefined）沿用 VtBtn 图标按钮的圆形 */
const roundedRadius = computed<string | undefined>(() => {
  const rounded = props.rounded
  if (rounded === undefined) return undefined
  if (rounded === true || rounded === '') return '50%'
  if (rounded === false || rounded === 0 || rounded === '0') return '0'

  switch (String(rounded).trim()) {
    case '0':
      return '0'
    case 'sm':
      return '2px'
    case 'lg':
      return 'var(--vt-radius-lg)'
    case 'xl':
      return 'calc(var(--vt-radius-lg) * 3)'
    case 'pill':
      return 'var(--vt-radius-full)'
    case 'circle':
      return '50%'
    case 'shaped':
      return 'calc(var(--vt-radius-lg) * 3) 0'
    default:
      return undefined
  }
})

const rootStyle = computed<CSSProperties | undefined>(() =>
  roundedRadius.value
    ? ({ '--vt-pagination-radius': roundedRadius.value } as CSSProperties)
    : undefined
)

function pageLabel(value: number, active: boolean): string {
  return active ? `Page ${value}, Current page` : `Go to page ${value}`
}

function selectPage(event: Event, value: number, navigation?: PaginationNavigationEvent): void {
  event.preventDefault()
  if (props.disabled || pageItemDisabled.value) return
  if (!Number.isFinite(value) || value < 1 || value > lengthValue.value) return
  if (navigation && value === page.value) return
  setPage(value)
  if (navigation === 'first') emit('first', value)
  else if (navigation === 'prev') emit('prev', value)
  else if (navigation === 'next') emit('next', value)
  else if (navigation === 'last') emit('last', value)
}

function focusCurrentPage(): void {
  rootRef.value?.querySelector<HTMLElement>('[aria-current="page"]')?.focus()
}

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  if (event.key === 'ArrowLeft' && page.value > 1) {
    setPage(page.value - 1)
    nextTick(focusCurrentPage)
  } else if (event.key === 'ArrowRight' && page.value < lengthValue.value) {
    setPage(page.value + 1)
    nextTick(focusCurrentPage)
  }
}
</script>

<template>
  <nav
    ref="rootRef"
    v-bind="$attrs"
    class="vt-pagination"
    data-vt-part="pagination"
    role="navigation"
    :aria-label="ariaLabel"
    :data-variant="variant"
    :data-size="size"
    :data-rounded="roundedAttr"
    :data-disabled="disabled ? '' : undefined"
    :style="rootStyle"
    @keydown="onKeydown"
  >
    <ul class="vt-pagination__list" data-vt-part="pagination-list">
      <li
        v-if="showFirstLast"
        class="vt-pagination__item vt-pagination__first"
        data-vt-part="pagination-first"
      >
        <VtBtn
          icon
          :variant="variant"
          :size="size"
          :color="inactiveColor"
          :disabled="prevDisabled"
          aria-label="First page"
          @click="selectPage($event, 1, 'first')"
        >
          <VtIcon class="vt-btn__icon" :icon="firstIconResolved" aria-hidden="true" />
        </VtBtn>
      </li>
      <li class="vt-pagination__item vt-pagination__prev" data-vt-part="pagination-prev">
        <VtBtn
          icon
          :variant="variant"
          :size="size"
          :color="inactiveColor"
          :disabled="prevDisabled"
          aria-label="Previous page"
          @click="selectPage($event, page - 1, 'prev')"
        >
          <VtIcon class="vt-btn__icon" :icon="prevIcon" aria-hidden="true" />
        </VtBtn>
      </li>

      <li
        v-for="item in items"
        :key="item.key"
        class="vt-pagination__item"
        data-vt-part="pagination-item"
        :data-active="item.isActive ? '' : undefined"
        :data-ellipsis="item.isEllipsis ? '' : undefined"
        :data-active-color="item.isActive && hasExplicitActiveColor ? '' : undefined"
      >
        <VtBtn
          v-if="item.isEllipsis"
          icon
          :variant="variant"
          :size="size"
          :color="inactiveColor"
          disabled
          aria-hidden="true"
        >
          {{ item.page }}
        </VtBtn>
        <VtBtn
          v-else
          icon
          :variant="variant"
          :size="size"
          :color="item.isActive ? resolvedActiveColor : inactiveColor"
          :disabled="pageItemDisabled"
          :aria-current="item.isActive ? 'page' : undefined"
          :aria-label="pageLabel(Number(item.page), item.isActive)"
          @click="selectPage($event, Number(item.page))"
        >
          {{ item.page }}
        </VtBtn>
      </li>

      <li class="vt-pagination__item vt-pagination__next" data-vt-part="pagination-next">
        <VtBtn
          icon
          :variant="variant"
          :size="size"
          :color="inactiveColor"
          :disabled="nextDisabled"
          aria-label="Next page"
          @click="selectPage($event, page + 1, 'next')"
        >
          <VtIcon class="vt-btn__icon" :icon="nextIcon" aria-hidden="true" />
        </VtBtn>
      </li>
      <li
        v-if="showFirstLast"
        class="vt-pagination__item vt-pagination__last"
        data-vt-part="pagination-last"
      >
        <VtBtn
          icon
          :variant="variant"
          :size="size"
          :color="inactiveColor"
          :disabled="nextDisabled"
          aria-label="Last page"
          @click="selectPage($event, lengthValue, 'last')"
        >
          <VtIcon class="vt-btn__icon" :icon="lastIconResolved" aria-hidden="true" />
        </VtBtn>
      </li>
    </ul>
  </nav>
</template>
