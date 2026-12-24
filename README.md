<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/readme-assets/hero-dark.webp">
    <img src="./docs/readme-assets/hero-light.webp" alt="Vuetique UI — 开箱即用的 Vue 3 组件库" width="100%">
  </picture>
</p>

<h1 align="center">Vuetique UI</h1>

<p align="center">
  无头内核 + 默认皮肤的 Vue 3.5 组件库。<strong>改一个主色，整套组件自动换肤。</strong>
</p>

<p align="center">
  <a href="https://wangliang01.github.io/vuetique-ui/"><img src="https://img.shields.io/badge/docs-online-7367f0?style=flat-square" alt="在线文档"></a>
  <img src="https://img.shields.io/badge/Vue-3.5-42b883?style=flat-square&logo=vue.js&logoColor=white" alt="Vue 3.5">
  <img src="https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/components-45%2B-7367f0?style=flat-square" alt="45+ 组件">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-808390?style=flat-square" alt="MIT License"></a>
</p>

<p align="center">
  <a href="https://wangliang01.github.io/vuetique-ui/"><strong>在线文档</strong></a> ·
  <a href="#快速体验">快速体验</a> ·
  <a href="#为什么是-vuetique">特性</a> ·
  <a href="#一键换肤">一键换肤</a> ·
  <a href="#组件预览">组件预览</a> ·
  <a href="#仓库结构">仓库结构</a>
</p>

---

## 为什么是 Vuetique

- **🎯 一主色派生亮 / 暗两套主题**：传一个 `#rrggbb` 种子色，按 WCAG 对比度自动算出主色、悬停、激活、浅底等全套令牌，并同步生成亮暗两套；`setTheme()` 运行时全局生效，零样式重建。
- **🧩 45+ 常用组件，API 贴近 Vuetify**：表单、表格、弹窗、菜单、轮播、分页、数据表格（含分组与行展开）等 84 个 `Vt*` 组件与子组件，熟悉 Vuetify 的项目可以平滑迁移。
- **🧱 无头内核 + 默认皮肤分层**：`@vuetique/core` 只管状态机、键盘交互和 WAI-ARIA，DOM 只输出 `data-vt-part` / `data-state` / `aria-*` 钩子，0 行视觉 CSS；`@vuetique/ui` 在此之上提供令牌、亮暗主题和组件样式。
- **♿ 可访问性与 SSR 冒烟测试**：按 WAI-ARIA APG 实现键盘与焦点行为，内建 axe 检查和 `renderToString` 冒烟测试，1100+ 单测。
- **📖 中文文档站 + 实时示例**：VitePress 构建，每个组件页都带可交互示例、可复制源码和完整 API 表。

## 一键换肤

下面的表单、下拉框、开关和按钮都是真实组件。点一个色块，整页配色立即跟着变——不需要改业务代码：

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/readme-assets/showcase-dark.webp">
    <img src="./docs/readme-assets/showcase-light.webp" alt="Vuetique UI 实时换肤演示" width="92%">
  </picture>
</p>

```ts
import { createApp } from 'vue'
import { createVuetique, useTheme } from '@vuetique/core'
import '@vuetique/ui/index.css'
import App from './App.vue'

// 传入任意主色，自动派生亮 / 暗品牌令牌；不传则使用内置默认主题
createApp(App)
  .use(createVuetique({ theme: '#0284c7' }))
  .mount('#app')

// 运行时任意组件内切换
const { setTheme } = useTheme()
setTheme('#7c3aed') // 立即全局生效
setTheme(null) // 回到默认主题
```

深色模式：给容器或 `<html>` 加 `.vt-theme-dark`（或 `data-vt-theme="dark"`）；暗色容器内局部切回浅色用 `.vt-theme-light`（或 `data-vt-theme="light"`）。

## 组件预览

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/readme-assets/demo-buttons-dark.webp">
    <img src="./docs/readme-assets/demo-buttons.webp" alt="VtBtn 语义色按钮" width="92%">
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/readme-assets/demo-table-dark.webp">
    <img src="./docs/readme-assets/demo-table.webp" alt="VtDataTable 数据表格" width="92%">
  </picture>
</p>

<details>
<summary><strong>展开查看完整组件清单（84 个 Vt* 组件与子组件）</strong></summary>

| 分类 | 组件 |
| --- | --- |
| 基础与操作 | `VtBtn`、`VtBtnToggle`、`VtIcon`、`VtDivider`、`VtSpacer` |
| 表单输入 | `VtForm`、`VtFormField`、`VtField`、`VtInput`、`VtLabel`、`VtTextField`、`VtTextarea`、`VtOtpInput`、`VtFileInput`、`VtCheckbox`、`VtRadio`、`VtRadioGroup`、`VtSwitch`、`VtSelect`、`VtAutocomplete`、`VtCombobox`、`VtSlider`、`VtRangeSlider`、`VtRating`、`VtColorPicker` |
| 布局与容器 | `VtContainer`、`VtRow`、`VtCol`、`VtLayout`、`VtMain`、`VtAppBar`、`VtAppBarTitle`、`VtToolbar`、`VtToolbarItems`、`VtToolbarTitle`、`VtNavigationDrawer`、`VtCard`、`VtCardItem`、`VtCardTitle`、`VtCardSubtitle`、`VtCardText`、`VtCardActions`、`VtExpansionPanels`、`VtExpansionPanel`、`VtExpansionPanelTitle`、`VtExpansionPanelText`、`VtSlideGroup`、`VtSlideGroupItem` |
| 数据展示 | `VtAvatar`、`VtBadge`、`VtChip`、`VtImg`、`VtResponsive`、`VtList`、`VtListGroup`、`VtListItem`、`VtListItemTitle`、`VtListItemSubtitle`、`VtListItemAction`、`VtListSubheader`、`VtTable`、`VtDataTable`、`VtDataTableCore`、`VtDataTableServer`、`VtTimeline`、`VtTimelineItem`、`VtSkeletonLoader` |
| 反馈与浮层 | `VtAlert`、`VtAlertTitle`、`VtProgressCircular`、`VtProgressLinear`、`VtDialog`、`VtMenu`、`VtOverlay`、`VtTooltip`、`VtSnackbar` |
| 导航与切换 | `VtBreadcrumbs`、`VtTabs`、`VtTab`、`VtWindow`、`VtWindowItem`、`VtCarousel`、`VtCarouselItem`、`VtPagination` |

</details>

## 快速体验

> 尚处于 v0.1 开发阶段，暂未发布到 npm。现在可以通过克隆仓库本地运行文档站体验。

```bash
git clone https://github.com/wangliang01/vuetique-ui.git
cd vuetique-ui
npm install
npm run dev   # 构建库并启动文档站 http://localhost:5173
```

最小使用示例：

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

## 仓库结构

```
packages/
  core/            @vuetique/core   无头内核、共享底座与主题运行时（0 行视觉 CSS）
  ui/              @vuetique/ui     Vt* 组件、两层设计令牌与默认主题（index.css）
apps/
  docs/            @vuetique/docs   VitePress 文档站与实时示例
docs/
  adr/             架构决策记录
  readme-assets/   README 预览图
GLOSSARY.md        领域词表
```

## 常用脚本

| 命令 | 作用 |
| --- | --- |
| `npm run build:libs` | 按依赖顺序构建 `core` → `ui` |
| `npm run dev` | 构建库并启动文档站 dev server |
| `npm run build` | 构建库 + 构建文档站 |
| `npm test` | Vitest 全量单测（行为 + axe + SSR，61 个文件 / 1105 个用例） |
| `npm run typecheck` | 构建库 + 各 workspace `vue-tsc --noEmit` |
| `npm run format:check` | Prettier 格式检查 |

> 改完 `packages/*` 源码后重跑 `npm run build:libs`（文档站从各包 `dist` 导入）；单测通过 alias 直读源码，不必先 build。

## 设计文档

- [架构决策记录](./docs/adr/) — [主题系统（0004）](./docs/adr/0004-theme-system.md) · [默认主题（0005）](./docs/adr/0005-default-theme.md) · [Vuetify 兼容 API（0007）](./docs/adr/0007-vuetify-compatible-api.md)
- [领域词表](./GLOSSARY.md)

## 致谢

架构与交互设计参考了以下开源项目：[Reka UI](https://reka-ui.com/)、[Floating UI](https://floating-ui.com/)、[Vuetify](https://vuetifyjs.com/)、[Iconify](https://iconify.design/)。

## 许可证

[MIT](./LICENSE) © 2026 wangliang01
