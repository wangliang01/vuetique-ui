# 介绍

Vuetique UI 是一套开箱即用的 Vue 3 组件库，目前提供 45+ 个常用组件。你只需要像用普通组件一样引入 `Vt*`（比如 `VtBtn`、`VtTextField`），样式、交互、表单校验和无障碍语义都已经配好。

内部把组件拆成了两层：**无头内核**负责状态、键盘、焦点和表单集成，**默认皮肤**负责外观；这样同一套行为可以换不同的视觉主题。日常业务开发只接触带样式的 `Vt*` 组件，想换肤时传入一个主色就行。

## 特性

- **开箱即用**：精挑的 45+ 常用组件，默认样式直接可用，中文文档配有可操作示例和复制按钮。
- **无头内核**：状态管理、键盘导航、焦点管理与 WAI-ARIA 语义集中在内核中，内核不包含视觉样式或色值。
- **可访问性**：组件按 WAI-ARIA Authoring Practices 实现，键盘交互、ARIA 语义与表单集成均有测试覆盖，并通过 axe 无障碍检查。
- **共享底座**：`asChild`、受控与非受控状态、Collection、DismissableLayer、Portal 与浮动定位等能力由所有组件复用。
- **设计令牌**：颜色、字体、尺寸、圆角、阴影与动效统一为 `--vt-*` CSS 变量，分为原始色板与语义令牌两层，内置深色主题。
- **主题换肤**：`createVuetique({ theme: '#0284c7' })` 传入一个主色种子，按 WCAG 对比度自动派生亮 / 暗两套品牌令牌；`useTheme().setTheme()` 可在运行时全局切换。
- **表单与 SSR**：`VtFormField` 自动关联标签、描述与错误信息；组件 ID 由 Vue 的 `useId` 生成，服务端与客户端输出一致。

## 包结构

| 包 | 职责 |
| --- | --- |
| `@vuetique/core` | 无头内核：共享底座、无头组件、配置与主题运行时。不含任何 CSS。 |
| `@vuetique/ui` | 默认皮肤：设计令牌、组件样式，以及带类名的 `Vt*` 组件。 |
| `@vuetique/docs` | 文档站（VitePress），即本站。 |

<div class="vt-layers">
  <div><strong>@vuetique/core</strong><span>无头内核 + 共享底座 + 配置 / 主题运行时。没有 CSS，没有任何具体色值。</span></div>
  <div><strong>@vuetique/ui</strong><span>默认皮肤：两层设计令牌（色板 → 语义）、Btn / Input / Checkbox / RadioGroup / FormField / Switch / Select 的 CSS 与带类名的 Vt* 组件。</span></div>
  <div><strong>你的业务代码</strong><span>写 &lt;VtSwitch v-model="x" /&gt;，不关心当前主题色与深浅模式。</span></div>
</div>

仓库目录：

```
packages/
  core/           @vuetique/core            无头内核 + 共享底座 + 运行时
  ui/   @vuetique/ui    默认皮肤（令牌 + CSS + Vt* 组件）
apps/
  docs/           @vuetique/docs            文档站
```

## 架构

内核负责行为，皮肤负责外观，两者通过稳定的 DOM 属性约定衔接。

以内核渲染的开关为例，输出不包含任何类名：

```html
<button
  type="button"
  role="switch"
  aria-checked="true"
  data-vt-part="switch-root"
  data-state="checked"
>
  <span data-vt-part="switch-thumb" data-state="checked"></span>
</button>
```

内核输出的钩子分为三类：

| 属性 | 含义 |
| --- | --- |
| `role`、`aria-*` | 无障碍语义与状态，供读屏软件识别。 |
| `data-vt-part` | 部件标识，如 `switch-root`、`select-trigger`，与 DOM 层级无关。 |
| `data-state`、`data-disabled`、`data-highlighted` 等 | 当前状态；布尔状态采用「存在即生效」的属性写法。 |

皮肤只需要匹配这些属性。默认皮肤在此基础上提供语义令牌与 `Vt*` 组件：

```css
.vt-switch { background-color: var(--vt-color-fill); }
.vt-switch[data-state='checked'] { background-color: var(--vt-color-primary); }
.vt-switch__thumb[data-state='checked'] { transform: translateX(var(--vt-switch-travel)); }
```

## 两种使用方式

| | 带皮肤的组件（推荐） | 无头组件 |
| --- | --- | --- |
| 导入来源 | `@vuetique/ui` | `@vuetique/core` |
| 适用场景 | 使用默认皮肤与默认主题、传入自定义主题色，或覆盖语义令牌 | 设计稿完全自定义，只需要行为与无障碍支持 |
| 样式来源 | 默认皮肤 CSS（识别 `data-vt-part` 与 `.vt-*` 类名） | 由使用方自行编写（识别 `data-*` 属性） |

**带皮肤的组件：**

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtTextField, VtSwitch } from '@vuetique/ui'

const enabled = ref(false)
const name = ref('')
</script>

<template>
  <VtSwitch v-model="enabled" aria-label="启用通知" />
  <VtTextField v-model="name" aria-label="项目名称" placeholder="请输入项目名称" />
  <VtBtn>保存</VtBtn>
</template>
```

**无头组件：**

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { SwitchRoot, SwitchThumb } from '@vuetique/core'

const enabled = ref(false)
</script>

<template>
  <SwitchRoot v-model="enabled" class="my-switch" aria-label="启用通知">
    <SwitchThumb class="my-switch__thumb" />
  </SwitchRoot>
</template>
```

`Vt*` 组件是在内核之上的便利层与默认样式。以选择器为例，`VtSelect` 用 `items`、`item-title` 与 `item-value` 描述数据，复杂菜单内容可通过 `menu` 插槽定制，详见 [Select](/components/select)。

## 设计原则

1. **行为与表现分离**：内核不写视觉 CSS，皮肤不写交互逻辑；更换主题色不修改业务代码。
2. **无障碍默认可用**：组件遵循 WAI-ARIA APG 的键盘与焦点模型，`aria-*` 属性由内核统一维护。
3. **渐进式组合**：从 `VtSelect` 的数据驱动 API，到 `menu` 插槽，再到直接使用无头组件，可按需选择组合层级。
4. **令牌优先的主题定制**：优先覆盖语义令牌，其次使用局部 CSS 变量，最后才编写部件级 CSS。
5. **稳定的 DOM 契约**：皮肤依赖 `data-vt-part` 与 `data-state`，不依赖内部类名与 DOM 层级。

## 下一步

- [快速上手](/guide/getting-started)：安装、注册插件并使用第一个组件。
- [组件](/components/button)：各组件的用法、示例与 API。
- [主题](/guide/theming) 与 [设计令牌](/guide/tokens)：传入主色自动派生配色，或手动覆盖令牌。
- [实现原理](/guide/internals)：共享底座与各组件的内部实现。
