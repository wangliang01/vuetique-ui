# Progress 进度指示器

用于展示任务或加载的完成进度，包含圆形进度环与线性进度条。

## 基础示例

### Progress Circular

<Demo src="progress-circular/color" title="color">

使用 `color` 设置进度环颜色。

</Demo>

<Demo src="progress-circular/indeterminate" title="Indeterminate">

不确定进度动画。

</Demo>

<Demo src="progress-circular/rotate" title="Rotate">

通过 `rotate` 旋转进度环。

</Demo>

<Demo src="progress-circular/size" title="Size">

通过 `size` 设置进度环尺寸。

</Demo>

### Progress Linear

<Demo src="progress-linear/color" title="Color">

使用 `color` 设置进度条颜色。

</Demo>

<Demo src="progress-linear/buffering" title="Buffering">

带缓冲区的进度条。

</Demo>

<Demo src="progress-linear/indeterminate" title="Indeterminate">

不确定进度动画。

</Demo>

<Demo src="progress-linear/reversed" title="Reversed">

启用 `reverse` 反转进度方向。

</Demo>

<Demo src="progress-linear/rounded" title="Rounded">

圆角进度条。

</Demo>

<Demo src="progress-linear/slots" title="Slots">

通过插槽自定义默认内容。

</Demo>

<Demo src="progress-linear/striped" title="Striped">

条纹样式进度条。

</Demo>

## 无障碍

- 根元素输出 `role="progressbar"`、`aria-valuemin="0"`、`aria-valuemax` 与 `aria-valuenow`（归一化后的 0–100 值）。
- `indeterminate` 时不输出 `aria-valuenow`；线性进度条 `active=false` 时输出 `aria-hidden="true"`。
- 必须提供可访问名称：传 `aria-label` 或 `aria-labelledby`。进度条不会自动生成名称。
- 背景、缓冲、确定条 / 不确定条、stream 与内容层都是装饰，带 `aria-hidden="true"`；SVG 的两个圆环同样不重复播报。
- 动画会遵守 `prefers-reduced-motion`：过渡关闭、循环动画放慢。

## API

### VtProgressLinear

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `number \| string` | `0` | 当前进度值（`v-model`） |
| `max` | `number \| string` | `100` | 进度最大值；同时作为 `aria-valuemax` |
| `height` | `number \| string` | `6` | 条高（px） |
| `color` | `string` | — | 进度条颜色：语义色名或任意 CSS 颜色 |
| `bgColor` | `string` | `var(--vt-color-fill)` | 轨道颜色；默认 `bg-color || color` 中的前者 |
| `bgOpacity` | `number \| string` | —（1） | 轨道不透明度 |
| `bufferValue` | `number \| string` | `0` | 缓冲进度值 |
| `bufferColor` | `string` | — | 缓冲条颜色，默认 `buffer-color || bg-color || color` |
| `bufferOpacity` | `number \| string` | —（1） | 缓冲条不透明度；stream 虚线流也使用它 |
| `indeterminate` | `boolean` | `false` | 不确定进度 |
| `rounded` | `boolean \| number \| string` | `true` | 容器胶囊圆角；`false` 关闭 |
| `roundedBar` | `boolean` | `true` | 内部进度条圆角 |
| `stream` | `boolean` | `false` | 缓冲流虚线 |
| `striped` | `boolean` | `false` | 斜纹动画 |
| `reverse` | `boolean` | `false` | 反转方向 |
| `active` | `boolean` | `true` | 活跃状态；`false` 时高度归零、动画暂停 |
| `tag` | `string` | `'div'` | 渲染的标签名 |

| 插槽 | 参数 | 说明 |
| --- | --- | --- |
| `default` | `{ value, buffer }` | 内容层；`value` / `buffer` 为归一化后的百分比 |

### VtProgressCircular

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `number \| string` | `0` | 当前进度 0–100（`v-model`），超出范围截断 |
| `color` | `string` | — | 描边颜色：语义色名或任意 CSS 颜色 |
| `bgColor` | `string` | — | 底环颜色，默认 `--vt-color-border` |
| `indeterminate` | `boolean \| string` | `false` | 不确定进度；`'disable-shrink'` 关闭伸缩动画 |
| `rotate` | `number \| string` | `0` | 起始角度偏移（deg），绘制从 `-90deg` 起算 |
| `width` | `number \| string` | `4` | 描边宽度 |
| `size` | `string \| number` | `'default'` | 尺寸：五档预设或数字（px） |
| `tag` | `string` | `'div'` | 渲染的标签名 |

| 插槽 | 参数 | 说明 |
| --- | --- | --- |
| `default` | `{ value }` | 圆环中心内容；`value` 为归一化后的百分比 |

### 数据属性与类名

| 部件 | 类名 | 数据属性与状态 |
| --- | --- | --- |
| 线性根 | `.vt-progress-linear` | `data-vt-part="progress-linear"`、`data-color`（仅语义色）、`data-bg-color`（仅语义色）、`data-indeterminate`、`data-rounded`、`data-rounded-bar`、`data-stream`、`data-striped`、`data-reverse`、`data-active` |
| 线性背景 / 缓冲 | `.vt-progress-linear__background`、`.vt-progress-linear__buffer` | `data-vt-part="progress-linear-background"` / `"progress-linear-buffer"`、`aria-hidden="true"` |
| 线性确定条 | `.vt-progress-linear__determinate` | `data-vt-part="progress-linear-determinate"`、`aria-hidden="true"` |
| 线性不确定条 | `.vt-progress-linear__indeterminate`、`.long`、`.short` | `data-vt-part="progress-linear-indeterminate"`、`aria-hidden="true"` |
| 线性 stream | `.vt-progress-linear__stream` | `data-vt-part="progress-linear-stream"`、`aria-hidden="true"` |
| 线性内容层 | `.vt-progress-linear__content` | `data-vt-part="progress-linear-content"` |
| 圆环根 | `.vt-progress-circular` | `data-vt-part="progress-circular"`、`data-color`（仅语义色）、`data-size`（仅预设档位）、`data-indeterminate`、`data-disable-shrink` |
| 圆环 SVG | `.vt-progress-circular__svg` | `data-vt-part="progress-circular-svg"` |
| 圆环底环 / 进度环 | `.vt-progress-circular__underlay`、`.vt-progress-circular__overlay` | `data-vt-part="progress-circular-underlay"` / `"progress-circular-overlay"` |
| 圆环内容层 | `.vt-progress-circular__content` | `data-vt-part="progress-circular-content"` |

`data-indeterminate`、`data-rounded`、`data-rounded-bar`、`data-stream`、`data-striped`、`data-reverse`、`data-active`、`data-disable-shrink` 为存在即生效的布尔钩子。组件颜色通过内联 CSS 变量传入（`--vt-progress-linear-bar-color`、`--vt-progress-linear-bg-color`、`--vt-progress-linear-buffer-color`、`--vt-progress-circular-underlay-color`），样式文件只引用 `--vt-*` 语义令牌。

## 进阶说明

### 默认主题默认值

线性进度条对齐 管理后台风格的默认值：

| 属性 | 默认值 | 说明 |
| --- | --- | --- |
| `height` | `6` | Vuetify 原始默认为 4 |
| `rounded` | `true` | 容器胶囊圆角 |
| `rounded-bar` | `true` | 内部进度条圆角 |
| `bg-color` | `var(--vt-color-fill)` | 轨道色，对应 默认主题的 `--v-track-bg`；轨道不透明度为 1（`$progress-linear-background-opacity`） |

圆形进度环没有 默认主题覆写，沿用 Vuetify 默认（`size: default`、`width: 4`）。

### 组件组成

| 组件 | 对应 Vuetify | 说明 |
| --- | --- | --- |
| `VtProgressLinear` | `VProgressLinear` | 水平进度条：确定 / 不确定、缓冲、流式、条纹、方向与高度 |
| `VtProgressCircular` | `VProgressCircular` | 圆形进度环：确定 / 不确定、尺寸、描边宽度与起始角度 |

两个组件都没有子组件，内部结构由默认皮肤生成（背景、缓冲、确定条 / 不确定条、内容层，或 SVG 底环与进度环）。

> 当前实现是 Vuetify 常用子集：线性进度条未包含 `clickable`、`absolute`、`location` 等属性；这些场景可用外部布局与事件自行组合。圆形进度环未包含 `--visible` 的滚动可见性优化，动画在挂载后即运行。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [默认皮肤](/skins/default)
- [设计令牌](/guide/tokens)
- [主题](/guide/theming)
- [Card 卡片](/components/card)
