<script setup lang="ts">
/**
 * SelectTrigger —— 无头触发器：<button role="combobox">
 *
 * 输出完整的 combobox 无障碍语义：aria-expanded / aria-controls / aria-activedescendant /
 * aria-disabled / aria-required，以及 data-state / data-disabled / data-placeholder 钩子。
 * 所有键盘交互委托给 SelectRoot（APG Select-Only Combobox）。
 */
import { computed, onBeforeUnmount, onMounted, ref, type ComponentPublicInstance } from 'vue'
import Primitive from '../../internal/Primitive.vue'
import { useSelectContext } from './context'

defineOptions({ name: 'SelectTrigger', inheritAttrs: false })

withDefaults(
  defineProps<{
    /** 把属性合并到唯一子元素上，而不是渲染自己的 <button> */
    asChild?: boolean
    /** 渲染的标签，默认 button */
    as?: string
  }>(),
  { asChild: false, as: 'button' }
)

const context = useSelectContext()
const primitiveRef = ref<ComponentPublicInstance | null>(null)

function syncTriggerEl() {
  const el = primitiveRef.value?.$el
  context.setTriggerEl(el instanceof HTMLElement ? el : null)
}

onMounted(syncTriggerEl)
onBeforeUnmount(() => context.setTriggerEl(null))

const activeDescendant = computed(() =>
  context.isOpen.value && context.highlightedId.value ? context.highlightedId.value : undefined
)
const isPlaceholder = computed(() =>
  context.multiple.value
    ? Array.isArray(context.value.value) && context.value.value.length === 0
    : context.value.value === ''
)
</script>

<template>
  <Primitive
    ref="primitiveRef"
    v-bind="$attrs"
    :as="as"
    :as-child="asChild"
    :type="asChild ? undefined : 'button'"
    :disabled="!asChild && context.disabled.value ? true : undefined"
    :id="context.triggerId.value"
    role="combobox"
    aria-haspopup="listbox"
    :aria-expanded="context.isOpen.value"
    :aria-controls="context.isOpen.value ? context.contentId : undefined"
    :aria-activedescendant="activeDescendant"
    :aria-disabled="context.disabled.value || undefined"
    :aria-required="context.required.value || undefined"
    :data-state="context.isOpen.value ? 'open' : 'closed'"
    :data-disabled="context.disabled.value ? '' : undefined"
    :data-placeholder="isPlaceholder ? '' : undefined"
    @click="context.toggleMenu()"
    @keydown="context.handleTriggerKeydown"
  >
    <slot
      :open="context.isOpen.value"
      :value="context.value.value"
      :disabled="context.disabled.value"
    />
  </Primitive>
</template>
