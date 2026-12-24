# Layout 布局

布局组件搭出后台页面的外框：VtLayout 管整体，VtAppBar 做顶栏，VtMain 放主内容。

## 何时使用

- **后台页面外壳**：顶部固定工具栏，下面放可滚动的主内容。
- **顶部或底部栏**：需要固定位置的导航栏、操作栏。
- **整页高度布局**：内容区独立滚动，页面整体不出现双滚动条。

## 安装

```ts
import {
  VtLayout,
  VtMain,
  VtAppBar,
  VtAppBarTitle,
  VtToolbar,
  VtToolbarTitle,
  VtToolbarItems
} from '@vuetique/ui'
```

## 基础用法

<Demo src="layout/basic" title="基础布局">

`VtLayout` 与 `VtMain` 组合成基本页面壳：布局容器负责背景与定位上下文，主内容区默认 `scrollable`，内容放进内部的滚动容器。

`VtLayout` 的 `full-height` 撑满 `100vh`（支持时升级为 `100dvh`）；`has-bg` 使用页面背景与前景令牌。`VtAppBar` 默认固定在视口顶部，放在局部容器（如预览区）时可加 `absolute` 改为相对父容器定位。

</Demo>

## 常见场景

### 顶栏 AppBar

<Demo src="layout/app-bar" title="顶栏与底栏">

`VtAppBar` 支持顶部 / 底部停靠（`location`）、阴影与去除阴影（`flat` / `elevation`）、语义色与自定义颜色、边框、`order`、`absolute` 与 `floating`，以及 `prepend` / `title` / `append` 插槽。

</Demo>

### 工具栏 Toolbar

<Demo src="layout/toolbar" title="工具栏">

`VtToolbar` 是通用工具栏容器：`color` 支持语义色（`primary` / `secondary` / `success` / `info` / `warning` / `danger` / `error`）或任意 CSS 颜色；不透明自定义色会按 Vuetify 的 `getForeground` 规则自动选择黑色或白色前景。`density` 支持 `default`、`comfortable`、`compact`，对应内容高度扣减 0 / 8 / 16px。

</Demo>

## 无障碍

- `VtMain` 默认渲染 `<main>` 并带 `role="main"`，外部 `role` 可覆盖；页面应只有一个主内容区。
- `VtAppBar` 默认渲染 `<header>` 并带 `role="banner"`，外部 `role` 可覆盖。
- `VtToolbar`、`VtAppBarTitle`、`VtToolbarTitle`、`VtToolbarItems` 不附加额外语义，标题层级可按需通过 `tag` 指定（如 `h1`）。
- 颜色与密度只影响视觉，不改变内容顺序与可访问名称；顶栏 / 工具栏内的操作按钮请使用原生按钮或带可访问名称的组件。

## API

### VtLayout

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `fullHeight` | `boolean` | `false` | 高度链撑满视口：`min-height: 100vh`，支持 dvh 时升级为 `100dvh` |
| `overlay` | `boolean` | `false` | 固定定位覆盖视口（`position: fixed; inset: 0`） |
| `hasBg` | `boolean` | `false` | 绘制页面背景与前景（`--vt-color-background` / `--vt-color-on-background`） |

插槽 `default`：布局内容（通常包含 `VtAppBar`、`VtMain`、`VtToolbar`）。

### VtMain

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `scrollable` | `boolean` | `true` | 内部滚动模式；开启时根元素绝对铺满布局，内容放进 `.vt-main__scroller` 纵向滚动 |
| `tag` | `string` | `'main'` | 根元素标签名 |

插槽 `default`：主内容。根元素默认 `role="main"`，传入 `role` 可覆盖。

### VtAppBar

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `flat` | `boolean` | `false` | 去掉阴影；为真时阴影档位恒为 0 |
| `elevation` | `number \| string` | `2` | 阴影档位 0–24（对应 `--vt-elevation-*`）；不传时默认 2，`flat` 优先 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'default'` | 密度；内容高度扣减 0 / 8 / 16px |
| `location` | `'top' \| 'bottom'` | `'top'` | 停靠位置 |
| `color` | `string` | — | 语义色名或任意 CSS 颜色；语义色走 `data-color` 令牌映射，自定义 CSS 颜色写内联背景并按 `getForeground` 选前景 |
| `height` | `number \| string` | `64` | 顶栏高度；数字按 px，其他字符串按 CSS 长度 |
| `border` | `boolean \| number \| string` | — | 边框：`true` / 空字符串 / 非零数字 / 真值字符串显示边框，`false` / `0` 不显示 |
| `order` | `number \| string` | — | 写入根元素 CSS `order`（非 0 生效），同时输出 `data-order` |
| `absolute` | `boolean` | `false` | 相对父容器定位（`position: absolute`），而非固定视口 |
| `floating` | `boolean` | `false` | 行内弹性宽度（`display: inline-flex; width: auto`） |
| `title` | `string \| number` | — | 标题快捷属性，自动渲染为 `VtAppBarTitle`；`#title` 插槽优先 |
| `tag` | `string` | `'header'` | 根元素标签名 |

| 插槽 | 说明 |
| --- | --- |
| `prepend` | 标题前的内容区 |
| `title` | 标题内容，覆盖 `title` 属性 |
| `default` | 标题后的主体内容 |
| `append` | 尾部操作区（常放 `VtToolbarItems`） |

根元素默认 `role="banner"`，传入 `role` 可覆盖。

### VtToolbar

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `flat` | `boolean` | `false` | 去掉阴影；为真时阴影档位恒为 0 |
| `elevation` | `number \| string` | `0` | 阴影档位 0–24；不传时默认 0 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'default'` | 密度；内容高度扣减 0 / 8 / 16px |
| `color` | `string` | — | 语义色名或任意 CSS 颜色，处理方式同 `VtAppBar` |
| `height` | `number \| string` | `64` | 工具栏高度；数字按 px，其他字符串按 CSS 长度 |
| `border` | `boolean \| number \| string` | — | 边框，规则同 `VtAppBar` |
| `title` | `string \| number` | — | 标题快捷属性，自动渲染为 `VtToolbarTitle`；`#title` 插槽优先 |
| `tag` | `string` | `'header'` | 根元素标签名 |

| 插槽 | 说明 |
| --- | --- |
| `prepend` | 标题前的内容区 |
| `title` | 标题内容，覆盖 `title` 属性 |
| `default` | 主体内容 |
| `append` | 尾部操作区 |

### VtAppBarTitle / VtToolbarTitle

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `text` | `string \| number` | — | 标题文本；`#text` 插槽优先 |
| `tag` | `string` | `'div'` | 根标签名；需要标题层级时可传 `'h2'` / `'h3'` 等 |

插槽：`text` 覆盖文本，`default` 追加在文本之后。没有任何文本时只渲染空根元素，不输出占位容器。

### VtToolbarItems

无属性，根元素为 `div`，透传 `class` / `style` / `aria-*` / `role` 等属性。插槽 `default`：操作按钮内容。

### 数据属性与类名

| 部件 | 类名 | 数据属性与状态 |
| --- | --- | --- |
| 布局根元素 | `.vt-layout` | `data-vt-part="layout"`、`data-full-height`、`data-overlay`、`data-has-bg` |
| 主内容根元素 | `.vt-main` | `data-vt-part="main"`、`role="main"`、`data-scrollable` |
| 主内容滚动容器 | `.vt-main__scroller` | `data-vt-part="main-scroller"` |
| 顶栏根元素 | `.vt-app-bar.vt-toolbar` | `data-vt-part="app-bar"`、`role="banner"`、`data-location`、`data-density`、`data-color`（仅语义色）、`data-elevation`、`data-order`、`data-flat`、`data-absolute`、`data-floating`、`data-border` |
| 工具栏根元素 | `.vt-toolbar` | `data-vt-part="toolbar"`、`data-density`、`data-color`（仅语义色）、`data-elevation`、`data-flat`、`data-border` |
| 工具栏内容区 | `.vt-toolbar__content` | 顶栏为 `data-vt-part="app-bar-content"`，工具栏为 `data-vt-part="toolbar-content"`；`prepend` / `append` 区分别带 `-prepend` / `-append` 钩子 |
| 标题 | `.vt-app-bar-title.vt-toolbar-title` / `.vt-toolbar-title` | `data-vt-part="app-bar-title"` / `data-vt-part="toolbar-title"` |
| 操作区 | `.vt-toolbar-items` | `data-vt-part="toolbar-items"` |

## 进阶说明

### 组件组成

| 组件 | 对应 Vuetify | 说明 |
| --- | --- | --- |
| `VtLayout` | `VLayout` / `VApp` 布局壳 | 相对定位的弹性容器，承载高度链、固定覆盖与页面背景 |
| `VtMain` | `VMain` | 主内容区；默认 `role="main"`，默认开启内部滚动 |
| `VtAppBar` | `VAppBar` | 顶栏 / 底栏；默认 `role="banner"`，默认固定定位 |
| `VtAppBarTitle` | `VAppBarTitle` | 顶栏标题，沿用工具栏标题样式，输出独立部件钩子 |
| `VtToolbar` | `VToolbar` | 通用工具栏容器 |
| `VtToolbarTitle` | `VToolbarTitle` | 工具栏标题：20px / 行高 28px，单行省略 |
| `VtToolbarItems` | `VToolbarItems` | 工具栏操作区容器：横向 flex，拉伸到内容高度 |

`VtToolbar` / `VtAppBar` 的渲染顺序与 Vuetify 一致：`prepend` → 标题（`title` 属性或 `#title` 插槽）→ 默认插槽 → `append`。

### 默认样式与 默认主题映射

| 项目 | 取值 | 来源 |
| --- | --- | --- |
| 布局容器 | `display: flex`、`position: relative`、`flex: 1 1 auto` | Vuetify `VLayout` |
| fullHeight | `min-height: 100vh; min-height: 100dvh` | Vuetify `VLayout` / `VApp` 视口高度 |
| 顶栏 / 工具栏高度 | 默认 64px；`comfortable` 扣 8px、`compact` 扣 16px | Vuetify `VToolbar` |
| 顶栏默认定位 | `position: fixed; top: 0; left: 0; right: 0`，`z-index: 11`（可用 `--vt-layout-appbar-z-index` 覆盖） | 默认主题导航栏 z-index 变量 |
| 工具栏默认外观 | `--vt-color-surface` 背景 + `--vt-color-on-surface` 前景 | Vuetify `VToolbar` |
| 标题 | 20px / 行高 28px，单行省略；与 `prepend` / `append` 间距 4px，标题起始外边距 20px | Vuetify `VToolbarTitle` |
| 内容区 | 横向 flex 居中、溢出隐藏 | Vuetify `VToolbar__content` |

样式源码只使用 `--vt-*` 语义令牌与 `data-*` 钩子，不写具体色值。

> 当前实现为 Vuetify 布局组件的常用子集，未包含：`VApp`、布局系统的 `--v-layout-*` 自动内边距、`VAppBar` 的 `scrollBehavior` / 折叠隐藏 / `v-model` 显隐 / `image`、`VToolbar` 的 `extended` / `extensionHeight` / `collapse` / `rounded` / `theme`，以及 `prominent` 密度档位。管理后台模板外壳的滚动逻辑不在本组件范围内。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Card 卡片](/components/card)
- [Btn 按钮](/components/button)
- [Divider 分割线](/components/divider)
- [设计令牌](/guide/tokens)
- [主题](/guide/theming)
