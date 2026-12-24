# SkeletonLoader 骨架屏

骨架屏在内容还没加载出来时先显示灰色占位，避免页面突然跳动。

## 何时使用

- **接口加载中**：先用骨架占住卡片、列表或文章的位置。
- **首屏加载**：让用户知道页面正在加载，而不是一片空白。
- **保持布局稳定**：内容出现时不会把下面的元素突然挤开。

## 安装

```ts
import { VtSkeletonLoader } from '@vuetique/ui'
```

## 基础用法

<Demo src="skeleton-loader/basic" title="基础用法">

默认插槽 + `loading` 切换：

对齐 Vuetify 语义：`isLoading = !slots.default || loading`。不传默认插槽时始终显示骨架；传了默认插槽且 `loading` 为 `false`（默认）时渲染插槽内容。

</Demo>

## 常见场景

### 类型

`type` 支持字符串或数组，多个类型以逗号分隔，`@N` 表示重复次数。常用类型：

| 类型 | 结构 |
| --- | --- |
| `avatar` / `heading` / `text` / `button` / `chip` / `divider` / `image` | 单个骨骼 |
| `sentences` | 2 个 `text` |
| `paragraph` | 3 个 `text` |
| `article` | `heading` + `paragraph` |
| `card` | `image` + `heading` |
| `card-avatar` | `image` + `list-item-avatar`（`avatar` + `text`） |
| `list-item` | `text` |
| `list-item-avatar` | `avatar` + `text` |
| `list-item-two-line` / `list-item-avatar-two-line` | `sentences`（可带 `avatar`） |
| `list-item-three-line` / `list-item-avatar-three-line` | `paragraph`（可带 `avatar`） |
| `table` | `table-heading` + `table-thead` + `table-tbody` + `table-tfoot` |
| `actions` | 2 个 `button` |
| `ossein` | 默认值，铺满高度的单个骨骼 |

<Demo src="skeleton-loader/types" title="常用类型">

演示「常用类型」的效果；点击卡片右上角的代码按钮可以展开完整代码。

</Demo>

### 复合类型与尺寸

<Demo src="skeleton-loader/card" title="卡片骨架与阴影">

`card`、`article`、`card-avatar` 等复合类型会展开成多块骨骼；`width` / `height` / `min-*` / `max-*` 仅在显示骨架时生效，`elevation` 为 0–24 档阴影。

</Demo>

### 静态骨架与颜色

<Demo src="skeleton-loader/boilerplate" title="boilerplate 与颜色">

`boilerplate` 关闭 shimmer 动画并去掉 `role="alert"` / `aria-busy` / `aria-live` 等加载语义，适合展示静态占位。`color` 接受语义色（`primary` 等）或任意 CSS 颜色，作为骨架底色。

</Demo>

## API

### VtSkeletonLoader

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `string \| string[]` | `'ossein'` | 骨架类型或类型数组 |
| `loading` | `boolean` | `false` | 强制显示骨架；无默认插槽时始终显示骨架 |
| `boilerplate` | `boolean` | `false` | 关闭 shimmer 与加载语义 |
| `color` | `string` | — | 语义色或任意 CSS 颜色 |
| `elevation` | `number \| string` | — | 阴影档位 0–24（仅加载时生效） |
| `height` / `width` | `number \| string` | — | 尺寸（仅加载时生效） |
| `minHeight` / `minWidth` / `maxHeight` / `maxWidth` | `number \| string` | — | 最小 / 最大尺寸（仅加载时生效） |
| `tag` | `string` | `'div'` | 根节点标签 |
| `loadingText` | `string` | `'Loading'` | 无障碍加载提示（`aria-label`） |

## 进阶说明

### 组件组成

| 组件 | 对应 Vuetify | 说明 |
| --- | --- | --- |
| `VtSkeletonLoader` | `VSkeletonLoader` | 根容器与骨骼树 |

骨骼节点带 `data-vt-part="skeleton-bone"` 与 `data-type`；根节点带 `data-vt-part="skeleton"`，`boilerplate` 时带 `data-boilerplate`。动画遵循 `prefers-reduced-motion: reduce`。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 和 Vuetify 的用法一样吗？

常用属性与事件尽量保持和 Vuetify 一致；差异与实现范围见下方「进阶说明」，完整属性以 API 表为准。

## 另请参阅

- [快速上手](/guide/getting-started)
- [主题定制](/guide/theming)
- [组件总览](/components/)
