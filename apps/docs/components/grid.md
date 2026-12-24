# Grid 栅格布局

栅格用 12 列把页面横向分栏，在手机、平板和桌面上自动调整宽度。

## 何时使用

- **响应式页面布局**：同一行在桌面显示多列，在手机自动堆叠。
- **表单多列排列**：把多个输入框对齐到同一套列宽。
- **卡片或指标列表**：用栅格控制每行列数和间距。

## 安装

```ts
import { VtCol, VtContainer, VtRow, VtSpacer } from '@vuetique/ui'
```

## 基础用法

<Demo src="grid/basic" title="基础用法">

`VtRow` 负责横向排列与自动换行，`VtCol` 按 12 列分摊宽度。未传 `cols` 的列会等宽伸缩；`cols="12"` 表示窄屏下占满一行：

</Demo>

## 常见场景

### 响应式断点

<Demo src="grid/responsive" title="响应式断点与等宽列">

`cols` 是最小断点（< 600px）的列宽；`sm` / `md` / `lg` / `xl` 在对应断点及以上生效，后写的大断点覆盖小断点。列宽取值支持 `1`–`12`、`auto`（按内容宽度）与等宽（只写属性、`true` 或空字符串）：

</Demo>

### 偏移、排序与自身对齐

<Demo src="grid/offset-order" title="offset / order / align-self">

`offset` 通过 `margin-inline-start` 推列（0–11 列）；`order` 在弹性容器中调整视觉顺序（`0`–`12`、`first`、`last`）；`align-self` 控制列在交叉轴上的自身对齐。`offset` 与 `order` 支持按断点分别设置（如 `offset-md`、`order-md`），`align-self` 只有基础值、没有响应式变体：

</Demo>

### 间距与行对齐

<Demo src="grid/gutters-align" title="no-gutters / dense 与行对齐">

`noGutters` 去掉列间距；`dense` 将 gutter 从 24px 收紧为 8px。`align`（`align-items`）、`justify`（`justify-content`）与 `alignContent`（`align-content`）控制行内与多行对齐：

</Demo>

### 容器与弹性占位

<Demo src="grid/container-spacer" title="VtContainer 与 VtSpacer">

`VtContainer` 在断点处限制最大宽度（md 900 / lg 1200 / xl 1440 / xxl 1440，后两者按 默认主题覆盖），设置 `fluid` 后取消上限；`VtSpacer` 在 flex 容器中撑开剩余空间：

</Demo>

## 无障碍

- 栅格组件不附带 ARIA role；需要语义结构时用 `tag` 指定标签（如 `VtContainer tag="main"`、`VtRow tag="nav"`、`VtCol tag="section"`）。
- `order` 与 `order-md` 只改变视觉顺序，不改变 DOM 顺序。屏幕阅读器与键盘焦点仍按 DOM 顺序移动；若顺序变化会影响含义，请调整 DOM 顺序或确保视觉与阅读顺序一致。
- `VtSpacer` 渲染空占位元素，仅用于 flex 布局撑开空间，不要在其中承载需要被读屏获取的信息。

## API

### VtContainer

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `fluid` | `boolean` | `false` | 流式容器：取消各断点的最大宽度限制 |
| `tag` | `string` | `'div'` | 渲染的标签名 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 容器内容 |

### VtRow

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `noGutters` | `boolean` | `false` | 去掉行负外边距与列内边距 |
| `dense` | `boolean` | `false` | 紧凑 gutter（8px） |
| `align` | `'start' \| 'end' \| 'center' \| 'baseline' \| 'stretch'` | — | 交叉轴对齐（`align-items`） |
| `justify` | `'start' \| 'end' \| 'center' \| 'space-between' \| 'space-around' \| 'space-evenly'` | — | 主轴对齐（`justify-content`） |
| `alignContent` | `'start' \| 'end' \| 'center' \| 'stretch' \| 'space-between' \| 'space-around' \| 'space-evenly'` | — | 多行对齐（`align-content`），无 `baseline` |
| `tag` | `string` | `'div'` | 渲染的标签名 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 行内列（通常为 `VtCol`） |

### VtCol

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `cols` | `string \| number \| boolean` | — | 基础列宽（1–12 / `'auto'` / 等宽） |
| `sm` / `md` / `lg` / `xl` | `string \| number \| boolean` | — | 对应断点起的列宽 |
| `offset` | `string \| number` | — | 基础左侧偏移（0–11 列） |
| `offsetSm` / `offsetMd` / `offsetLg` / `offsetXl` | `string \| number` | — | 对应断点起的偏移 |
| `order` | `string \| number` | — | 基础排序（`0`–`12` / `'first'` / `'last'`） |
| `orderSm` / `orderMd` / `orderLg` / `orderXl` | `string \| number` | — | 对应断点起的排序 |
| `alignSelf` | `'auto' \| 'start' \| 'end' \| 'center' \| 'baseline' \| 'stretch'` | — | 列自身交叉轴对齐 |
| `tag` | `string` | `'div'` | 渲染的标签名 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 列内容 |

### VtSpacer

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tag` | `string` | `'div'` | 渲染的标签名 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 占位元素内容（可选，通常为空） |

### 数据属性与类名

| 部件 | 属性 | 说明 |
| --- | --- | --- |
| 容器 `.vt-container` | `data-vt-part="container"`、`data-fluid`（存在即生效） | 流式容器 |
| 行 `.vt-row` | `data-vt-part="row"`、`data-no-gutters`、`data-dense` | 存在即生效 |
| 行 `.vt-row` | `data-align`、`data-justify`、`data-align-content` | 对齐取值 |
| 列 `.vt-col` | `data-vt-part="col"`、`data-cols`、`data-sm`、`data-md`、`data-lg`、`data-xl` | 列宽取值 `1`–`12` / `auto` / `true` |
| 列 `.vt-col` | `data-offset`、`data-offset-sm`、`data-offset-md`、`data-offset-lg`、`data-offset-xl` | 偏移 0–11 |
| 列 `.vt-col` | `data-order`、`data-order-sm`、`data-order-md`、`data-order-lg`、`data-order-xl` | `first` / 0–12 / `last` |
| 列 `.vt-col` | `data-align-self` | 列自身对齐 |
| 占位 `.vt-spacer` | `data-vt-part="spacer"` | 撑开剩余空间 |

默认皮肤类名：`.vt-container`、`.vt-row`、`.vt-col`、`.vt-spacer`。`class`、`style` 与其余 `attrs`（如 `id`、`aria-*`、事件监听）透传到根元素。

## 进阶说明

### 断点与列宽

| Prop | 生效宽度 | 说明 |
| --- | --- | --- |
| `cols` | `< 600px` 起 | 基础列宽，可被更大断点覆盖 |
| `sm` | `≥ 600px` | 小屏断点 |
| `md` | `≥ 960px` | 中屏断点 |
| `lg` | `≥ 1280px` | 大屏断点 |
| `xl` | `≥ 1920px` | 超大屏断点 |

| 值 | 效果 |
| --- | --- |
| `1`–`12`（数字或字符串） | 占 `n / 12` 宽度（`flex: 0 0 n/12` + `max-width: n/12`） |
| `'auto'` | 宽度随内容（`flex: 0 0 auto; width: auto`） |
| `true` / 空属性 | 该断点下等宽伸缩（`flex-basis: 0; flex-grow: 1`） |
| 不传 / `false` | 不输出属性；列保持基础样式（等宽伸缩） |

### 设计令牌

栅格与容器尺寸取自 `--vt-*` 令牌（定义于 `tokens.css`），可在任意容器上覆盖：

| 令牌 | 默认值 | 说明 |
| --- | --- | --- |
| `--vt-grid-gutter` | `24px` | 行与列的默认 gutter（列左右各 12px，行外边距 -12px） |
| `--vt-grid-gutter-dense` | `8px` | `dense` 行 gutter |
| `--vt-container-padding-x` | `16px` | 容器内边距 |
| `--vt-container-max-width-md` | `900px` | ≥960px 的容器最大宽度 |
| `--vt-container-max-width-lg` | `1200px` | ≥1280px 的容器最大宽度 |
| `--vt-container-max-width-xl` | `1440px` | ≥1920px 的容器最大宽度（默认主题覆盖） |
| `--vt-container-max-width-xxl` | `1440px` | ≥2560px 的容器最大宽度（默认主题覆盖） |

### 无头组件

`Vt*` 栅格组件在 `@vuetique/core` 都有对应的无头部件（0 行视觉 CSS），只负责把 props 归一化为 `data-vt-part` 与 `data-*`，样式全部由默认皮肤 `grid.css` 按属性选择器与媒体查询完成：

| 无头组件 | 对应皮肤组件 | `data-vt-part` |
| --- | --- | --- |
| `ContainerRoot` | `VtContainer` | `container` |
| `RowRoot` | `VtRow` | `row` |
| `ColRoot` | `VtCol` | `col` |
| `SpacerRoot` | `VtSpacer` | `spacer` |

无头组件的 props 与上表一致，`tag` 在无头层叫 `as`（默认 `'div'`，渲染标签名）；`class`、`style` 与其余 attrs 同样透传到根元素。

```vue
<script setup lang="ts">
import { ColRoot, RowRoot } from '@vuetique/core'
import '@vuetique/ui/index.css'
</script>

<template>
  <RowRoot class="vt-row">
    <ColRoot class="vt-col" :cols="12" :md="6">左侧</ColRoot>
    <ColRoot class="vt-col" :cols="12" :md="6">右侧</ColRoot>
  </RowRoot>
</template>
```

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 和 Vuetify 的用法一样吗？

常用属性与事件尽量保持和 Vuetify 一致；差异与实现范围见下方「进阶说明」，完整属性以 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [设计令牌](/guide/tokens)
- [主题](/guide/theming)
- [快速上手](/guide/getting-started)
