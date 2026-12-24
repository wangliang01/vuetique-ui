<script setup lang="ts">
/**
 * Portal —— 把浮层传送到 body（或指定容器），逃脱祖先的 overflow / transform / z-index 陷阱。
 *
 *   - `to` 优先，其次取 VtConfigProvider 的 portalContainer，最后回退 'body'
 *   - SSR 下服务端输出内联结构；客户端首帧也保持内联（与 SSR 一致，hydrate 无差异），
 *     挂载完成后再启用 Teleport
 */
import { computed, onMounted, ref } from 'vue'
import { useConfig } from '../config/context'

defineOptions({ name: 'VtPortal' })

const props = withDefaults(
  defineProps<{
    /** 传送到哪里：CSS 选择器或元素；不传用 ConfigProvider 配置，默认 body */
    to?: string | HTMLElement
    disabled?: boolean
  }>(),
  { disabled: false }
)

const config = useConfig()
// 服务端不执行 onMounted；客户端 hydrate 首帧也仍处于「未挂载」，两边都内联渲染，
// 挂载完成才切到 Teleport —— 否则默认展开的浮层会在 hydrate 后原地再渲染一份。
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})

const target = computed(() => props.to ?? config.value.portalContainer ?? 'body')
</script>

<template>
  <Teleport :to="target" :disabled="disabled || !mounted">
    <slot />
  </Teleport>
</template>
