<script setup lang="ts">
/**
 * ButtonRoot —— 无头按钮（0 行视觉 CSS）
 *
 * 职责：type 默认 "button"（防止放在表单里意外提交）、loading 时禁用并输出 aria-busy /
 * data-loading（阻止重复提交）、asChild 把属性合并到链接等唯一子元素、输出 data-vt-part 钩子。
 * 样式由皮肤层认 data-variant / data-color / data-size / data-loading 完成。
 */
import Primitive from '../../internal/Primitive.vue'

defineOptions({ name: 'ButtonRoot', inheritAttrs: false })

withDefaults(
  defineProps<{
    disabled?: boolean
    /** 加载中：按钮不可点，输出 aria-busy="true" 与 data-loading */
    loading?: boolean
    /** 原生 button 的 type，默认 button（表单里不写 type 会变成 submit） */
    type?: 'button' | 'submit' | 'reset'
    /** 把属性合并到唯一子元素上（如 <a>），而不是渲染自己的 <button> */
    asChild?: boolean
    /** 渲染的标签，默认 button */
    as?: string
  }>(),
  { disabled: false, loading: false, type: 'button', asChild: false, as: 'button' }
)
</script>

<template>
  <Primitive
    v-bind="$attrs"
    :as="as"
    :as-child="asChild"
    :type="asChild || as !== 'button' ? undefined : type"
    :disabled="!asChild && as === 'button' && (disabled || loading) ? true : undefined"
    :aria-disabled="disabled || loading || undefined"
    :aria-busy="loading || undefined"
    data-vt-part="button"
    :data-loading="loading ? '' : undefined"
    :data-disabled="disabled || loading ? '' : undefined"
  >
    <slot :loading="loading" :disabled="disabled" />
  </Primitive>
</template>
