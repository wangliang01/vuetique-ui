<script setup lang="ts">
import { ref } from 'vue'
import { VtProgressLinear } from '@vuetique/ui'

const active = ref(true)
</script>

<template>
  <div class="stack">
    <div>
      <p class="caption">indeterminate：long / short 两条循环动画</p>
      <VtProgressLinear indeterminate color="primary" aria-label="加载中" />
    </div>

    <div>
      <p class="caption">reverse：从右往左</p>
      <VtProgressLinear indeterminate reverse color="info" aria-label="反向加载中" />
    </div>

    <div>
      <p class="caption">active：{{ active ? '运行' : '暂停' }}（高度同时归零）</p>
      <VtProgressLinear
        indeterminate
        :active="active"
        color="success"
        aria-label="可暂停的加载条"
      />
      <label class="toggle">
        <input v-model="active" type="checkbox" />
        active
      </label>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 20px;
  width: 100%;
  max-width: 520px;
}
.caption {
  margin: 0 0 8px;
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.toggle {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  margin-top: 10px;
  font-size: 13px;
}
</style>
