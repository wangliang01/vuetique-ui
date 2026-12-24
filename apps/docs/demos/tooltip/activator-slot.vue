<script setup lang="ts">
import { VtAvatar, VtBtn, VtIcon, VtTooltip } from '@vuetique/ui'
</script>

<template>
  <div class="row">
    <VtTooltip location="top" text="使用 #activator 插槽绑定触发元素">
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="tonal">插槽触发</VtBtn>
      </template>
    </VtTooltip>

    <VtTooltip location="bottom" text="任意元素都可以作为触发器">
      <template #activator="{ props }">
        <VtIcon v-bind="props" icon="tabler-brand-instagram" size="24" />
      </template>
    </VtTooltip>

    <VtTooltip location="top" text="Peter Harper">
      <template #activator="{ props }">
        <VtAvatar v-bind="props" color="success" variant="tonal" size="38">PH</VtAvatar>
      </template>
    </VtTooltip>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}
</style>
