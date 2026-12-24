<script setup lang="ts">
/**
 * VtWindowItem —— 窗口子项（对齐 Vuetify 3.6.13 VWindowItem 常用子集）。
 *
 *   - 通过 WindowContext 注册分组（value 省略时按注册顺序索引）
 *   - 惰性渲染：非激活项默认不渲染插槽；eager（本项或 VtWindow eager）时首次渲染后保留，
 *     非激活仅 display:none（v-show）
 *   - 过渡：继承 VtWindow 解析后的 vt-* 过渡类；transition=false 关闭；
 *     传 Vuetify 名（如 v-window-x-transition / v-fade-transition）自动映射到 vt-*
 *   - 激活项 data-state="active"；根元素默认无 role，需要时传 role="tabpanel"
 *     （同值 VtTab 的 aria-controls 会自动指向本项 id）
 *
 * 样式与过渡类见 styles/tabs.css。
 */
import { computed, inject, onBeforeUnmount, ref, useAttrs, watch } from 'vue'
import { useGroupItem } from '@vuetique/core'
import { TabsKey, WindowKey, toSkinTransition, useWindowContext, valueKey } from './tabsContext'

defineOptions({ name: 'VtWindowItem', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 窗口项的值，对应 VtWindow 的 v-model；不传时按注册顺序索引 */
    value?: string | number
    /** 首次渲染后保留内容（非激活时 display:none）；与 VtWindow 的 eager 任一为 true 即生效 */
    eager?: boolean
    /** 本项过渡名（Vuetify 名或皮肤 vt-* 名）；false 关闭本项过渡 */
    transition?: boolean | string
    /** 选中时附加的类名（皮肤自身用 data-state="active" 表达激活态） */
    selectedClass?: string
  }>(),
  {
    value: undefined,
    eager: false,
    transition: undefined,
    selectedClass: undefined
  }
)

const attrs = useAttrs()
const windowCtx = useWindowContext()
const groupItem = useGroupItem(props, WindowKey, true)
const { id, isSelected, value, selectedClass } = groupItem

/* ---------- 与 VtTabs 的面板关联（可选） ---------- */

const tabs = inject(TabsKey, null)
const panelKey = computed(() => valueKey(value.value))
const panelId = computed(() => {
  const explicit = attrs.id
  return typeof explicit === 'string' && explicit ? explicit : id
})

if (tabs) {
  tabs.registerPanel(panelKey.value, panelId.value)
  onBeforeUnmount(() => {
    tabs.unregisterPanel(panelKey.value, panelId.value)
  })
  watch(panelKey, (next, prev) => {
    if (prev != null) tabs.unregisterPanel(prev, panelId.value)
    tabs.registerPanel(next, panelId.value)
  })
  watch(panelId, (next, prev) => {
    if (prev !== next) {
      tabs.unregisterPanel(panelKey.value, prev)
      tabs.registerPanel(panelKey.value, next)
    }
  })
}

/* ---------- 惰性渲染与过渡 ---------- */

const effectiveEager = computed(() => props.eager || windowCtx.eager.value)

const resolvedTransitionName = computed<string | false>(() => {
  const windowTransition = windowCtx.transitionName.value
  // 窗口级 transition=false 关闭所有子项过渡
  if (windowTransition === false) return false
  if (props.transition === false) return false
  if (typeof props.transition === 'string' && props.transition.trim()) {
    return toSkinTransition(props.transition.trim())
  }
  return windowTransition
})

const transitionEnabled = computed(
  () => resolvedTransitionName.value !== false && resolvedTransitionName.value !== ''
)
const transitionForBinding = computed(() =>
  resolvedTransitionName.value === false ? '' : resolvedTransitionName.value
)

const isBooted = ref(effectiveEager.value || isSelected.value)
const hasContent = computed(() => isBooted.value || effectiveEager.value || isSelected.value)

watch(isSelected, (active) => {
  if (active) {
    isBooted.value = true
  } else if (!transitionEnabled.value && !effectiveEager.value) {
    // 关闭过渡时离开即卸载内容；启用过渡时等 after-leave 再卸载
    isBooted.value = false
  }
})

watch(effectiveEager, (eager) => {
  if (eager) isBooted.value = true
  else if (!isSelected.value) isBooted.value = false
})

function handleAfterLeave() {
  if (!effectiveEager.value) isBooted.value = false
}
</script>

<template>
  <Transition :name="transitionForBinding" :css="transitionEnabled" @after-leave="handleAfterLeave">
    <div
      v-show="isSelected"
      v-bind="$attrs"
      :id="panelId"
      :class="selectedClass"
      class="vt-window-item"
      data-vt-part="window-item"
      :data-state="isSelected ? 'active' : undefined"
    >
      <slot v-if="hasContent" />
    </div>
  </Transition>
</template>
