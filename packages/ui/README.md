# @vuetique/ui

[Vuetique UI](https://github.com/wangliang01/vuetique-ui) 的默认皮肤与组件库：提供 84 个 `Vt*` 组件与子组件、两层设计令牌、内置深色主题与离线常用图标子集。

## 安装

```bash
npm install @vuetique/core @vuetique/ui
```

**环境要求**：Vue `^3.5.0`。

## 快速上手

```ts
// main.ts
import { createApp } from 'vue'
import { createVuetique } from '@vuetique/core'
import '@vuetique/ui/index.css'
import App from './App.vue'

createApp(App).use(createVuetique({ theme: '#0284c7' })).mount('#app')
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtFormField, VtTextField, VtSelect, VtSwitch } from '@vuetique/ui'

const email = ref('')
const notify = ref(true)
const region = ref<string>()
const regions = [
  { title: '华东', value: 'east' },
  { title: '华北', value: 'north' },
  { title: '华南', value: 'south' }
]
</script>

<template>
  <VtFormField label="邮箱" required>
    <VtTextField v-model="email" type="email" placeholder="name@example.com" />
  </VtFormField>
  <VtSwitch v-model="notify" aria-label="接收通知" />
  <VtSelect v-model="region" :items="regions" aria-label="区域" />
  <VtBtn type="submit">保存</VtBtn>
</template>
```

## 文档与源码

- 在线文档：https://wangliang01.github.io/vuetique-ui/
- GitHub 仓库：https://github.com/wangliang01/vuetique-ui
- 问题反馈：https://github.com/wangliang01/vuetique-ui/issues

## 许可证

[MIT](./LICENSE) © 2026 wangliang01
