<script setup lang="ts">
/**
 * ListGroup —— 无头列表分组（0 行视觉 CSS）
 *
 * 职责：展开 / 收起状态（v-model:opened 在 ListRoot 上，受控 + 非受控）、
 * activator 属性（id / aria-expanded / aria-controls / onClick）、嵌套分组的祖先展开，
 * 并输出 data-vt-part / data-open / data-fluid / data-subgroup 钩子。
 *
 * 默认插槽拿到 isOpen / activatorProps / headerId / itemsId / toggleIcon 等状态，
 * activator 子树需要包在 ListGroupActivator 里（激活态与点击行为才会被识别为分组 header）。
 * 皮肤层据此渲染 header（VtListItem）与 items 容器。
 */
import { computed, onBeforeUnmount, provide, ref, toRef } from 'vue'
import Primitive from '../../internal/Primitive.vue'
import { useVtId } from '../../internal/useId'
import { ListGroupKey, useListContext, useListGroupContext, type ListGroupContext } from './context'

defineOptions({ name: 'ListGroup', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 分组标识：与 ListRoot 的 v-model:opened 数组对应；不传时使用内部稳定 id */
    value?: unknown
    /** header 标题（activator 内列表项的默认 title） */
    title?: string | number
    /** 展开图标；不传时继承 ListRoot 的 expandIcon */
    expandIcon?: string
    /** 收起图标；不传时继承 ListRoot 的 collapseIcon */
    collapseIcon?: string
    /** 子项不递增缩进（Vuetify fluid） */
    fluid?: boolean
    /** 子分组：展开图标默认放在 prepend（Vuetify subgroup） */
    subgroup?: boolean
    /** 渲染的标签，默认 div */
    as?: string
  }>(),
  {
    expandIcon: undefined,
    collapseIcon: undefined,
    fluid: false,
    subgroup: false,
    as: 'div'
  }
)

const list = useListContext()
const parentGroup = useListGroupContext()
const fallbackValue = useVtId('vt-list-group')
const headerId = useVtId('vt-list-group-header')
const itemsId = useVtId('vt-list-group-items')

const groupValue = computed(() => (props.value !== undefined ? props.value : fallbackValue))

/* ---------- 展开状态：ListRoot 的 opened 数组，或独立使用时的本地状态 ---------- */

const localOpen = ref(false)

const isOpen = computed(() =>
  list ? list.opened.value.some((value) => value === groupValue.value) : localOpen.value
)

const toggleIcon = computed(() => {
  if (isOpen.value) return props.collapseIcon ?? list?.collapseIcon.value
  return props.expandIcon ?? list?.expandIcon.value
})

function toggle(event?: Event): void {
  if (list) {
    list.open(groupValue.value, !isOpen.value, event)
    return
  }
  localOpen.value = !localOpen.value
}

/* ---------- 分组注册（展开子分组时补全祖先） ---------- */

if (list) {
  const unregister = list.registerGroup(groupValue.value, parentGroup?.value.value)
  onBeforeUnmount(unregister)
}

/* ---------- activator 属性 ---------- */

const activatorProps = computed<Record<string, unknown>>(() => ({
  id: headerId,
  // 与 Vuetify activator defaults 一致：展开时 header 处于 active（皮肤层传给列表项）
  active: isOpen.value,
  'aria-expanded': isOpen.value ? 'true' : 'false',
  'aria-controls': itemsId,
  onClick: (event: MouseEvent) => {
    event.stopPropagation()
    toggle(event)
  }
}))

provide(ListGroupKey, {
  value: computed(() => groupValue.value),
  title: toRef(props, 'title'),
  isOpen,
  toggle,
  toggleIcon,
  subgroup: props.subgroup,
  headerId,
  itemsId,
  activatorProps
} as ListGroupContext)
</script>

<template>
  <Primitive
    v-bind="$attrs"
    :as="as"
    data-vt-part="list-group"
    :data-open="isOpen ? '' : undefined"
    :data-fluid="fluid ? '' : undefined"
    :data-subgroup="subgroup ? '' : undefined"
  >
    <slot name="activator" :props="activatorProps" :isOpen="isOpen" :toggleIcon="toggleIcon" />
    <slot
      :isOpen="isOpen"
      :activatorProps="activatorProps"
      :headerId="headerId"
      :itemsId="itemsId"
      :toggleIcon="toggleIcon"
      :toggle="toggle"
    />
  </Primitive>
</template>
