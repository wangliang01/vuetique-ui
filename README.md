# Vuetique UI

基于 Vue 3.5 的组件库：**无头内核**（行为与无障碍）+ **默认皮肤**（语义令牌 + 组件样式 + 主题派生），附带动手可读的 VitePress 文档站。

> 状态：v0.1，开发中。当前组件：Btn、BtnToggle、TextField、Textarea、OtpInput、FileInput、Checkbox、RadioGroup、Rating、Slider、RangeSlider、Form、FormField、Switch、Select、Autocomplete、Combobox、ConfigProvider、Row / Col / Container / Spacer、SlideGroup、Card 家族、Alert、Divider、Icon、Img / Responsive、Avatar、Table、List、Badge、Chip、Progress、Transitions、Tooltip、Menu、Dialog、Snackbar、Tabs、Carousel、Pagination、DataTable、DataTableServer；默认皮肤内置 Vuetique 默认主题（亮 / 暗），传入一个主色即可派生整套配色。

## 特性

- **无头内核** `@vuetique/core`：与 Reka UI 同思路，只负责状态机、键盘交互、WAI-ARIA，DOM 只输出 `data-vt-part` / `data-state` / `aria-*` 钩子，0 行视觉 CSS。
- **共享底座**：`Primitive` + `Slot`（`asChild`）、`useControllableState`、`useVtId`、`Collection`、`useDismissableLayer`、`Portal`（Floating UI 定位）、`FormField` 上下文。新组件复用同一套底座。
- **主题运行时**：`createVuetique({ theme: '#0284c7' })` 传入一个主色种子，按 WCAG 对比度自动派生亮 / 暗两套品牌令牌；`useTheme().setTheme()` 运行时全局切换，不传则使用默认 默认主题主题。
- **默认皮肤** `@vuetique/ui`：对外 `Vt*` 组件 + 两层设计令牌（色板 → 语义）+ 深色模式；`VtBtn` 对齐 Vuetify `VBtn`：`elevated / flat / tonal / outlined / text / plain` 六种变体、`primary / secondary / success / info / warning / danger` 等语义色与五档尺寸 / 密度，FormField 自动关联 label、description、error。
- **可访问性与 SSR**：WAI-ARIA APG 交互模式、axe 自动化检查、`renderToString` 冒烟测试。
- **文档站**：每个组件页都有实时示例（可交互 + 可复制源码）、实现原理、API 表。

## 快速上手

```bash
npm install
npm run dev   # 构建库并启动文档站 http://localhost:5173
```

在应用中使用：

```ts
// main.ts
import { createApp } from 'vue'
import { createVuetique } from '@vuetique/core'
import '@vuetique/ui/index.css'
import App from './App.vue'

createApp(App).use(createVuetique()).mount('#app')
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtFormField, VtTextField, VtFileInput, VtSelect, VtSwitch } from '@vuetique/ui'

const email = ref('')
const attachments = ref<File[]>([])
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
  <VtFileInput v-model="attachments" multiple chips accept="application/pdf" aria-label="附件" />
  <VtSwitch v-model="notify" aria-label="接收通知" />
  <VtSelect v-model="region" :items="regions" aria-label="区域" />
  <VtBtn type="submit">保存</VtBtn>
</template>
```

自定义主题色（自动派生亮 / 暗品牌令牌），并在运行时切换：

```ts
import { createVuetique, useTheme } from '@vuetique/core'
import '@vuetique/ui/index.css'

app.use(createVuetique({ theme: '#0284c7' }))

// 任意组件内
const { theme, setTheme } = useTheme()
setTheme('#7c3aed') // 立即全局生效
setTheme(null) // 回到初始主题（未传则内置默认）
```

深色模式：给容器或 `<html>` 加 `.vt-theme-dark`（或 `data-vt-theme="dark"`）；暗色容器内局部切回浅色用 `.vt-theme-light`（或 `data-vt-theme="light"`）。自定义主题色已同时包含亮 / 暗两套值。

## 仓库结构

```
packages/
  core/            @vuetique/core           无头内核 + 共享底座 + 配置 / 主题运行时
    src/internal/  共享底座（Primitive/Slot、useControllableState、useVtId、Collection、useDismissableLayer、Portal、formField）
    src/config/    VtConfigProvider + useConfig
    src/theme/     createVuetique / useTheme / applyTheme / deriveTheme
    src/primitives/ 无头组件：Button、BtnToggle、SlideGroup、Input、Checkbox、RadioGroup、Rating、Switch、Select
  ui/              @vuetique/ui              Vt* 组件 + 令牌 + 样式（index.css）
apps/
  docs/            @vuetique/docs           VitePress 文档站（指南 / 组件 / 皮肤 + demos/ 实时示例）
docs/
  adr/             架构决策记录（0003 为当前架构）
  archive/         历史文档归档
GLOSSARY.md        领域词表
```

## 脚本（仓库根目录）

| 命令 | 作用 |
| --- | --- |
| `npm run build:libs` | 按依赖顺序构建 2 个库（core → ui） |
| `npm run dev` | `build:libs` + 启动文档站 dev server |
| `npm run docs:dev` / `docs:build` | 文档站开发 / 构建 |
| `npm run build` | `build:libs` + `docs:build` |
| `npm test` | Vitest 全量单测（行为 + axe + SSR / hydration，共 61 个文件 / 1105 个用例） |
| `npm run typecheck` | `build:libs` + 各 workspace `vue-tsc --noEmit` |
| `npm run format` / `format:check` | Prettier 格式化 / 检查 |

改完 `packages/*` 源码后要重跑 `npm run build:libs`（文档站从各包 `dist` 导入）；单测通过 alias 直读源码，不必先 build。

## 文档

- **文档站**：指南（介绍、快速上手、实现原理、主题、设计令牌）、组件（Button、BtnToggle、Input、Textarea、OtpInput、FileInput、Checkbox、RadioGroup、Rating、Slider、RangeSlider、Form、FormField、Switch、Select、Autocomplete、Combobox、ConfigProvider、SlideGroup、Icon、Img、Avatar、Table、List、Badge、Chip、Alert、Progress、Transitions、Tooltip、Menu、Dialog、Snackbar、Tabs、Carousel、Pagination、DataTable、DataTableServer）、默认皮肤。`npm run dev` 本地查看。
- **架构决策**：[ADR-0004 主题系统（主色种子派生亮 / 暗品牌令牌）](docs/adr/0004-theme-system.md)；[ADR-0003 共享底座 + 文档站重做](docs/adr/0003-shared-foundation-and-slim-skin.md)（皮肤协议部分被 0004 取代）。
- **词表**：[GLOSSARY.md](GLOSSARY.md)。

## 许可证

[MIT](LICENSE)
