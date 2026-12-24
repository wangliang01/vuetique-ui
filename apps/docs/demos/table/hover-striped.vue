<script setup lang="ts">
import { VtTable } from '@vuetique/ui'

const desserts = [
  { dessert: 'Frozen Yogurt', calories: 159, fat: 6 },
  { dessert: 'Ice cream sandwich', calories: 237, fat: 9 },
  { dessert: 'Eclair', calories: 262, fat: 16 },
  { dessert: 'Cupcake', calories: 305, fat: 3.7 },
  { dessert: 'Gingerbread', calories: 356, fat: 16 }
]
</script>

<template>
  <div class="blocks">
    <section>
      <p class="label">hover：悬停高亮整行</p>
      <VtTable hover class="demo-table">
        <thead>
          <tr>
            <th scope="col">Dessert</th>
            <th scope="col">Calories</th>
            <th scope="col">Fat (g)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in desserts" :key="item.dessert">
            <td>{{ item.dessert }}</td>
            <td>{{ item.calories }}</td>
            <td>{{ item.fat }}</td>
          </tr>
        </tbody>
      </VtTable>
    </section>

    <section>
      <p class="label">striped：第 1、3、5… 行使用 surface-muted 背景</p>
      <VtTable striped class="demo-table">
        <thead>
          <tr>
            <th scope="col">Dessert</th>
            <th scope="col">Calories</th>
            <th scope="col">Fat (g)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in desserts" :key="item.dessert">
            <td>{{ item.dessert }}</td>
            <td>{{ item.calories }}</td>
            <td>{{ item.fat }}</td>
          </tr>
        </tbody>
      </VtTable>
    </section>
  </div>
</template>

<style scoped>
.blocks {
  display: grid;
  gap: 24px;
  width: 100%;
}

.label {
  margin: 0 0 8px;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}

.demo-table {
  width: 100%;
}

/* 文档站 .vp-doc 自带的表格样式会穿透 demo，这里还原组件自身外观 */
.demo-table :deep(.vt-table__wrapper > table) {
  display: table;
  margin: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
}

.demo-table :deep(th),
.demo-table :deep(td) {
  border-right: 0;
  background-color: transparent;
}

.demo-table :deep(.vt-table__wrapper > table > tbody > tr),
.demo-table :deep(.vt-table__wrapper > table > tbody > tr:hover) {
  border-top: 0;
  background: transparent;
}
</style>
