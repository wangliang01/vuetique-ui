# Carousel 轮播

轮播在有限空间里依次展示多张内容，适合图片或公告。

## 何时使用

- **首页横幅或产品图**：一次只展示一张，自动或手动切换。
- **图片集浏览**：用户点击箭头或指示点翻看。
- **重要公告轮播**：多张卡片轮流出现。

## 安装

```ts
import { VtCarousel, VtCarouselItem } from '@vuetique/ui'
```

## 基础用法

<Demo src="carousel/basic" title="基础轮播与 v-model">

`v-model` 绑定当前项，箭头、指示点与外部状态保持同步；默认高度 `500`，默认首尾循环。

`modelValue` 既可以是 `VtCarouselItem` 的 `value`，也可以是项的注册顺序索引（0 起）；不传 `value` 的项自动按顺序取索引。受控时组件只发出 `update:modelValue`，由外部通过 `v-model` 更新；非受控时自行切换并同步发出事件。

</Demo>

## 常见场景

### 自动轮播

<Demo src="carousel/cycle" title="cycle 与 interval">

`cycle` 默认关闭（模板中的两处用法都显式开启），开启后按 `interval` 定时前进，默认间隔 `6000ms`。切换或关闭 `cycle` 会重置计时器，组件卸载时自动清理。`continuous=false` 时到达最后一张后停住。

</Demo>

### 箭头、指示点与边界

<Demo src="carousel/arrows" title="箭头策略、循环与指示点">

`show-arrows` 支持 `'always'`（常显）、`'hover'`（悬停 / 聚焦显示，默认）与 `false`（隐藏）；传 `true` 等同 `'always'`。`continuous=false` 时首张隐藏上一张箭头、末张隐藏下一张箭头，并阻止越界切换。可用 `hide-delimiters` 隐藏指示点、`hide-delimiter-background` 去掉指示点底栏背景。

</Demo>

### 指示点图标

`delimiter-icon` 默认为 `tabler-circle`（`defaultIcons.delimiter`），可传任意图标名，或传返回 VNode 的函数（例如 `() => h(VtIcon, { icon: 'tabler-star' })`）完全自定义指示点图标。

### 进度条

`progress` 为 `true` 时在底部显示进度条，数值为 `(当前索引 + 1) / 总项数`；传字符串（如 `'info'`）时同时作为 `VtProgressLinear` 的颜色。可访问名称默认为「轮播进度」。

### 图片项

给 `VtCarouselItem` 传 `src` / `alt` 时直接使用 `VtImg` 包裹内容，默认插槽成为图片上的覆盖内容；配合 `eager` 可让非首张图片提前渲染。懒渲染下，未激活项（且未设置 `eager`）不会渲染内容，首次激活后保留在 DOM 中。

### 方向与触摸

- `reverse` 反转过渡与触摸方向，根元素输出 `data-reverse`。
- `touch` 默认开启：左滑下一张、右滑上一张，竖向滑动忽略；`touch=false` 关闭；传对象可覆盖 `left` / `right` 回调，或监听 `start` / `move` / `end`。

## 无障碍

- 根元素默认 `role="region"` 与 `aria-roledescription="carousel"`，可用 `role` 覆盖。
- 箭头按钮使用 `VtBtn` 渲染，默认带「上一张」「下一张」可访问名称，可用 `prev-label` / `next-label` 覆盖。
- 指示点容器 `role="tablist"`，每个指示点为 `role="tab"`，当前项 `aria-selected="true"`，并带「第 N 张，共 M 张」的可访问名称。
- 进度条带 `aria-label="轮播进度"`，切换时同步更新 `aria-valuenow`。
- 图标均为装饰性输出（`aria-hidden="true"`）；`show-arrows="hover"` 下通过 `:focus-within` 在键盘聚焦时显示箭头。

## API

### VtCarousel

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `unknown` | —（非受控） | 当前激活项的 `value` 或顺序索引；配合 `v-model` 使用 |
| `cycle` | `boolean` | `false` | 是否自动轮播；默认关闭，模板用法显式开启 |
| `continuous` | `boolean` | `true` | 是否首尾循环；`false` 时在首张 / 末张停住并隐藏对应箭头 |
| `interval` | `number \| string` | `6000` | 自动轮播间隔（毫秒） |
| `height` | `number \| string` | `500` | 轮播高度；数字按 px，字符串原样输出 |
| `showArrows` | `boolean \| 'always' \| 'hover'` | `'hover'` | 箭头显示策略；`true` 等同 `'always'`，`false` 隐藏 |
| `hideDelimiters` | `boolean` | `false` | 隐藏指示点 |
| `hideDelimiterBackground` | `boolean` | `false` | 去掉指示点区域背景 |
| `delimiterIcon` | `string \| (() => VNode)` | `'$delimiter'` | 指示点图标名（`'$delimiter'` 取默认 `tabler-circle`）或返回 VNode 的函数 |
| `progress` | `boolean \| string` | — | 显示进度条；字符串同时作为进度条颜色 |
| `reverse` | `boolean` | `false` | 反转过渡与触摸方向 |
| `touch` | `boolean \| CarouselTouchOptions` | —（开启） | 触摸滑动；`false` 关闭，对象可覆盖 `left` / `right` 等回调 |
| `color` | `string` | — | 指示点激活色，默认 `primary` |
| `prevIcon` | `string` | `'$prev'` | 上一张箭头图标，`'$prev'` 取默认 `tabler-chevron-left` |
| `nextIcon` | `string` | `'$next'` | 下一张箭头图标，`'$next'` 取默认 `tabler-chevron-right` |
| `prevLabel` | `string` | `'上一张'` | 上一张箭头的可访问名称 |
| `nextLabel` | `string` | `'下一张'` | 下一张箭头的可访问名称 |

其他属性（`class`、`style`、`id`、`aria-*`、`role` 等）透传到根元素；外部 `style` 会与内部高度合并，外部 `role` 可覆盖默认的 `role="region"`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `unknown` | 切换项时发出；受控 / 非受控都会触发 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 轮播项列表；作用域参数 `{ group }` 暴露底层分组控制器 |

### VtCarouselItem

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `unknown` | 注册顺序索引 | 该项的值，与 `VtCarousel` 的 `modelValue` 对应 |
| `transition` | `string \| boolean` | — | 进入过渡名；`false` 关闭过渡；不传用轮播默认过渡 |
| `reverseTransition` | `string \| boolean` | — | 反向过渡（返回上一张 / `reverse` 时） |
| `eager` | `boolean` | `false` | 立即渲染，不等首次激活 |
| `src` | `string` | — | 图片地址；传入时用 `VtImg` 包裹内容 |
| `alt` | `string` | — | 图片替代文本 |
| `cover` | `boolean` | `false` | 透传给 `VtImg`，图片等比裁剪铺满 |
| `aspectRatio` | `number \| string` | — | 透传给 `VtImg` 的宽高比 |

其他属性（`class`、`style`、`id`、`aria-*` 等）透传到项根元素。

| 插槽 | 说明 |
| --- | --- |
| `default` | 项内容；传入 `src` 时作为 `VtImg` 的覆盖内容层 |

### 数据属性

| 部件 | 数据属性与状态 |
| --- | --- |
| 根元素 | `data-vt-part="carousel"`、`role="region"`、`aria-roledescription="carousel"`、`data-show-arrows`、`data-hide-delimiter-background`、`data-reverse` |
| 内容容器 | `data-vt-part="carousel-container"` |
| 控制层 | `data-vt-part="carousel-controls"` |
| 上一张 / 下一张 | `data-vt-part="carousel-prev"` / `"carousel-next"`，内部为 `VtBtn`（`data-vt-part="button"`） |
| 指示点容器 | `data-vt-part="carousel-delimiters"`，`role="tablist"` |
| 单个指示点 | `data-vt-part="carousel-delimiter"`；激活时带 `data-active`；内部按钮为 `role="tab"` 与 `aria-selected` |
| 进度条 | `data-vt-part="carousel-progress"`，内部 `VtProgressLinear`（`role="progressbar"`） |
| 轮播项 | `data-vt-part="carousel-item"`，当前项带 `data-active` |

## 进阶说明

### 组件组成

| 组件 | 对应 Vuetify | 说明 |
| --- | --- | --- |
| `VtCarousel` | `VCarousel` | 根容器：管理分组、切换、自动轮播、箭头、指示点、进度条与触摸 |
| `VtCarouselItem` | `VtCarouselItem` | 单个轮播项：`value`、过渡、懒渲染、可选 `VtImg` 包裹 |

### 实现范围说明

- 自动轮播使用 `setInterval`，手动切换或修改 `cycle` / `interval` 时重置，卸载时清理。
- `show-arrows` 的 `true` 归一为 `'always'`；`continuous=false` 时会在边界直接隐藏不可用的箭头。
- `VtCarouselItem` 在首次激活或 `eager` 之前不渲染插槽内容（对齐 Vuetify 的懒渲染）；SSR 输出首张内容与轮播结构。
- 当前实现未包含 Vuetify 的 `vertical`、`theme`、`tag`、`disabled`、`next` / `prev` 实例方法以及 `CarouselTransition` 等高级过渡组件；这些不在票据范围内。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Button 按钮](/components/button)
- [Img 图片](/components/img)
- [Progress 进度](/components/progress)
- [设计令牌](/guide/tokens)
- [主题](/guide/theming)
