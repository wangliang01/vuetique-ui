<script setup lang="ts">
/**
 * VtExpansionPanelText —— 面板展开内容区（对齐 Vuetify 3.6.13 VExpansionPanelText 常用子集）。
 *
 * 使用皮肤已有的 VtExpandTransition 做高度展开 / 收起；展开时渲染内容包装层，
 * 默认懒渲染（首次展开后才挂载内容，除非面板 eager）；关闭后通过 onAfterLeave 复位。
 * 输出 role="region" 与 aria-labelledby（指向对应标题按钮）。
 */
import { computed, ref, watch } from 'vue'
import { useExpansionPanelContext } from './expansionPanelContext'
import { VtExpandTransition } from './transitions'

defineOptions({ name: 'VtExpansionPanelText', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 跳过懒渲染：初始即使收起也渲染内容；不传继承面板的 eager */
    eager?: boolean
  }>(),
  { eager: undefined }
)

const panel = useExpansionPanelContext()
const eager = computed(() => props.eager ?? panel.eager.value)
const booted = ref(false)
const hasContent = computed(() => booted.value || eager.value || panel.isSelected.value)

watch(
  panel.isSelected,
  (selected) => {
    if (selected) booted.value = true
  },
  { immediate: true }
)

function onAfterLeave(): void {
  if (!eager.value) booted.value = false
}
</script>

<template>
  <VtExpandTransition @after-leave="onAfterLeave">
    <div
      v-show="panel.isSelected.value"
      v-bind="$attrs"
      class="vt-expansion-panel-text"
      data-vt-part="expansion-panel-text"
      role="region"
      :id="panel.textId"
      :aria-labelledby="panel.titleId"
    >
      <div v-if="hasContent" class="vt-expansion-panel-text__wrapper">
        <slot />
      </div>
    </div>
  </VtExpandTransition>
</template>
