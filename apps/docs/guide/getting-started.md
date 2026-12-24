# 快速上手

这一页带你在几分钟内装好组件库、引入样式，并跑起第一个组件。只需要三步：**安装两个包 → 注册插件和样式 → 在页面里使用 `Vt*` 组件**。

> 第一次使用？建议先照抄下面的代码跑通，再回头看后面的主题和全局配置。

## 环境要求

- Vue `^3.5`（内核使用内置的 `useId` 生成服务端与客户端一致的组件 ID）
- 支持 ES Modules 的现代构建工具（已在 Vite 5+ 验证）

## 安装

Vuetique UI 由无头内核与默认皮肤两个包组成，需要同时安装：

::: code-group

```bash [npm]
npm install @vuetique/core @vuetique/ui
```

```bash [pnpm]
pnpm add @vuetique/core @vuetique/ui
```

:::

::: tip 当前版本
`@vuetique/core` 与 `@vuetique/ui` 目前是仓库内的 monorepo 包，版本均为 `0.1.0`。在仓库内通过工作区依赖直接引用；在独立项目中使用时，需先执行 `npm run build:libs` 构建产物，再通过本地路径或私有源安装。
:::

## 注册插件与样式

在应用入口注册 `createVuetique()`，并引入默认皮肤样式（一次即可）：

```ts
// main.ts
import { createApp } from 'vue'
import { createVuetique } from '@vuetique/core'
import '@vuetique/ui/index.css'
import App from './App.vue'

createApp(App).use(createVuetique()).mount('#app')
```

`Vt*` 组件依赖这些样式，请确保 `@vuetique/ui/index.css` 已被引入。不传 `theme` 时使用内置的 Vuetique 默认主题。

## 基础用法

`Vt*` 组件从 `@vuetique/ui` 导入，用法与原生表单控件一致：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  VtBtn,
  VtFormField,
  VtTextField,
  VtSelect,
  VtSwitch
} from '@vuetique/ui'

const email = ref('')
const enabled = ref(true)
const region = ref('')
const items = [
  { title: '华东 · 上海', value: 'east' },
  { title: '华北 · 北京', value: 'north' }
]
</script>

<template>
  <form @submit.prevent>
    <VtFormField label="邮箱" required>
      <VtTextField v-model="email" type="email" placeholder="name@example.com" autocomplete="email" />
    </VtFormField>
    <VtSwitch v-model="enabled" aria-label="启用通知" />
    <VtSelect v-model="region" :items="items" aria-label="选择区域" />
    <VtBtn type="submit">保存</VtBtn>
  </form>
</template>
```

每个组件的变体、尺寸、无障碍行为与完整 API 见对应的组件文档。

## 主题

### 主题色

传入一个主色（`#rgb` 或 `#rrggbb`），自动派生亮 / 暗两套品牌令牌；不传则使用内置的 Vuetique 默认主题：

```ts
// main.ts
app.use(createVuetique({ theme: '#0284c7' }))
```

运行时通过 `useTheme()` 切换；`setTheme(null)` 回到初始主题（未传则内置默认）：

```ts
import { useTheme } from '@vuetique/core'

const { theme, setTheme } = useTheme()
setTheme('#7c3aed')
setTheme(null)
```

<Demo src="theme/switch" title="运行时切换主题色">

点几个色块试试：整个页面里所有组件的配色会一起变化，不用改任何业务代码；点「恢复默认」就回到内置主题。

</Demo>

派生规则（对比度目标、种子只取色相与彩度）与完整 API 见 [主题](/guide/theming)。

### 深色模式

默认皮肤内置一套深色令牌。在 `<html>` 或任意容器上添加 `.vt-theme-dark`（或 `data-vt-theme="dark"`）即可切换为深色：

```html
<html class="vt-theme-dark">
```

在深色容器内部局部切回浅色，使用 `.vt-theme-light`（或 `data-vt-theme="light"`）。自定义主题色同时包含亮 / 暗两套值，切到深色时自动换用暗色那一套。

<Demo src="theme/dark" title="浅色与深色令牌">

同一个组件在浅色和深色下的样子。只要在 `html` 或任意容器上加上对应的主题类，整块区域的配色就会切换。

</Demo>

### 自定义令牌

覆盖语义令牌即可调整圆角等非颜色视觉值，作用范围取决于变量写在哪个选择器上：

```css
:root {
  --vt-radius-md: 10px;
}
```

完整的令牌列表与覆盖方式见 [设计令牌](/guide/tokens)。

## 全局配置

`VtConfigProvider` 为组件树提供文案、浮层容器与文本方向等配置，可嵌套并按需覆盖：

```vue
<script setup lang="ts">
import { VtConfigProvider } from '@vuetique/core'
import { VtSelect } from '@vuetique/ui'

const items = [
  { title: '华东 · 上海', value: 'east' },
  { title: '华北 · 北京', value: 'north' }
]
</script>

<template>
  <VtConfigProvider :locale="{ selectPlaceholder: 'Pick a region' }">
    <VtSelect :items="items" aria-label="选择区域" />
  </VtConfigProvider>
</template>
```

完整字段见 [ConfigProvider](/components/config-provider)。

## 服务端渲染

- 组件 ID 来自 Vue 的 `useId`，服务端与客户端保持一致；`SelectContent` 仅在展开后渲染，关闭状态下服务端不会输出 `role="listbox"`。
- `createVuetique` 与 `applyTheme` 在无 `document` 的环境中是空操作，可直接在 SSR 入口调用 `app.use(createVuetique({ theme }))`。
- 主题令牌由客户端 `applyTheme` 注入 `<style data-vt-theme>`。如果首屏需要自定义主题且不希望闪烁，可用 `deriveTheme(color)` 的结果输出静态 CSS 或在服务端渲染的 `<html>` 上内联同样 6 个变量，详见 [主题](/guide/theming)。

## 在仓库中开发

```bash
npm install          # 安装依赖
npm run dev          # 构建库并启动文档站开发服务器
npm test             # 单元测试（Vitest + happy-dom + axe + SSR）
npm run typecheck    # 构建库后对全部 workspace 执行 vue-tsc
npm run build        # build:libs + 文档站构建
```

| 脚本 | 作用 |
| --- | --- |
| `npm run build:libs` | 按依赖顺序构建 core → ui 到各自的 `dist/` |
| `npm run dev` | 先执行 `build:libs`，再启动文档站开发服务器 |
| `npm run docs:dev` | 仅启动 VitePress 开发服务器（需已构建库产物） |
| `npm test` / `npm run test:watch` | 运行 / 监听全部测试 |
| `npm run typecheck` | 先构建库，再对每个 workspace 执行 `vue-tsc --noEmit` |
| `npm run docs:build` | 仅构建文档站 |
| `npm run build` | 构建全部库与文档站 |
| `npm run format` / `format:check` | 使用 Prettier 格式化 / 检查格式 |

## 下一步

- [Btn 按钮](/components/button)：从第一个组件开始浏览。
- [FormField 表单字段](/components/formfield)：组合标签、校验与多个表单控件。
- [主题](/guide/theming)：传入主色自动派生亮 / 暗配色，运行时切换。
- [设计令牌](/guide/tokens)：了解可覆盖的变量与优先级模型。
- [实现原理](/guide/internals)：了解共享底座与内部约定。
