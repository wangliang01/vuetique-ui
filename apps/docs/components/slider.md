# Slider 滑块

用于在数值范围内通过拖动滑块选择值。

## 基础示例

<Demo src="slider/basic" title="Basic">

基础滑块。

</Demo>

<Demo src="slider/disabled-and-readonly" title="Disabled and Readonly">

禁用与只读状态。

</Demo>

<Demo src="slider/colors" title="Colors">

自定义滑块颜色。

</Demo>

<Demo src="slider/icons" title="Icons">

在滑块前后添加图标。

</Demo>

<Demo src="slider/step" title="Step">

设置滑动步长。

</Demo>

<Demo src="slider/validation" title="Validation">

输入校验与错误提示。

</Demo>

<Demo src="slider/min-and-max" title="Min and Max">

设置最小和最大值。

</Demo>

<Demo src="slider/size" title="Size">

调整滑块尺寸。

</Demo>

<Demo src="slider/thumb" title="Thumb">

自定义滑块手柄。

</Demo>

<Demo src="slider/ticks" title="Ticks">

显示刻度标记。

</Demo>

<Demo src="slider/vertical" title="Vertical">

纵向滑块。

</Demo>

<Demo src="slider/append-text-field" title="Append text field">

滑块与文本输入框组合。

</Demo>

<Demo src="slider/append-and-prepend" title="Append and prepend">

滑块前后添加附加内容。

</Demo>

## 无障碍

- 滑块是 `role="slider"` 的元素，输出 `aria-valuemin` / `aria-valuemax` / `aria-valuenow` / `aria-orientation`。
- 可访问名称：传入 `label` 时通过 `aria-labelledby` 指向标签；否则用 `name` 作为 `aria-label`；也可以直接传 `aria-label` / `aria-labelledby`。
- 禁用时 `tabindex="-1"`；只读时输出 `aria-readonly="true"` 且不响应键盘与拖动。
- 错误态输出 `aria-invalid="true"`。
- 焦点样式由默认皮肤通过 `:focus-visible` 与 `--vt-color-focus-ring` 提供。

### 键盘交互

| 按键 | 行为 |
| --- | --- |
| `←` / `→` | 减少 / 增加一个 `step`（竖直方向为 `↓` / `↑`） |
| `Shift` + 方向键 | 步长放大 3 倍（无 `step` 时为 10 倍） |
| `Ctrl` + 方向键 | 步长放大 2 倍（无 `step` 时为 5 倍） |
| `Home` | 跳到区间最小值 |
| `End` | 跳到区间最大值 |
| `PageUp` / `PageDown` | 一次跳 10 个 `step` |
| `Tab` | 聚焦 / 离开 |

区间滑杆中，起点滑块的上限是终点，终点滑块的下限是起点。

## API

### VtSlider Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `number \| string` | `undefined` | 受控值（`v-model`）；不传则为非受控 |
| `min` | `number \| string` | `0` | 最小值 |
| `max` | `number \| string` | `100` | 最大值 |
| `step` | `number \| string` | `0` | 步长；`0` 表示连续取值 |
| `direction` | `'horizontal' \| 'vertical'` | `'horizontal'` | 方向 |
| `reverse` | `boolean` | `false` | 反转方向（RTL 由 `ConfigProvider` 的 `dir` 决定） |
| `disabled` | `boolean` | — | 禁用；未传时继承 `FormField` |
| `readonly` | `boolean` | `false` | 只读 |
| `error` | `boolean` | — | 错误态；未传时继承 `FormField` |
| `required` | `boolean` | — | 必填；未传时继承 `FormField` |
| `color` | `string` | — | 强调色：语义色名或 CSS 颜色 |
| `trackColor` | `string` | — | 轨道底色 |
| `thumbColor` | `string` | — | 滑块颜色 |
| `trackFillColor` | `string` | — | 填充色 |
| `thumbSize` | `number \| string` | `20` | 滑块直径（px） |
| `trackSize` | `number \| string` | `4` | 轨道粗细（px） |
| `tickSize` | `number \| string` | `2` | 刻度尺寸（px） |
| `showTicks` | `boolean \| 'always'` | `false` | 是否显示刻度 |
| `ticks` | `number[] \| Record<string, string>` | — | 刻度值 / 刻度文案 |
| `thumbLabel` | `boolean \| 'always'` | — | 数值标签 |
| `label` | `string` | — | 标签（同时是可访问名称） |
| `prependIcon` | `string` | — | 前置图标 |
| `appendIcon` | `string` | — | 后置图标 |
| `name` | `string` | — | 表单字段名；传入后渲染隐藏 `<input>` |
| `id` | `string` | — | 控件 id |
| `rules` | `FormRule[]` | `[]` | 校验规则 |
| `validateOn` | `string` | `'input'` | 校验时机：`input` / `blur` / `lazy` |
| `maxErrors` | `number \| string` | `1` | 最多展示的错误条数 |
| `hideDetails` | `boolean \| 'auto'` | `'auto'` | 是否隐藏错误详情区 |

### VtRangeSlider Props

与 `VtSlider` 一致，差异如下：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `number[]` | `undefined` | 受控值：`[起点, 终点]`；不传则为非受控 |

### Events

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `number`（区间为 `number[]`） | 值变化时触发 |
| `update:focused` | `boolean` | 滑块聚焦状态变化 |
| `start` | `number`（区间为 `number[]`） | 开始拖动时触发 |
| `end` | `number`（区间为 `number[]`） | 结束拖动时触发 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `label` | 标签内容；作用域：`{ id, label, value, modelValue }` |
| `prepend` | 前置内容；作用域同上 |
| `append` | 后置内容；作用域同上 |
| `thumb-label` | 数值气泡内容；作用域：`{ modelValue }` |
| `tick-label` | 刻度文案；作用域：`{ tick, index }` |
| `message` | 错误文案；作用域：`{ message }` |

### 数据属性与类名

| 部件 | 属性 | 说明 |
| --- | --- | --- |
| 根元素 `.vt-slider` | `data-vt-part="slider"` | 组件标识 |
| 根元素 `.vt-slider` | `data-direction` | `horizontal` / `vertical` |
| 根元素 `.vt-slider` | `data-color` | 语义色名 |
| 根元素 `.vt-slider` | `data-accent`、`data-track-color` | 是否设置了强调色 / 轨道底色 |
| 根元素 `.vt-slider` | `data-disabled`、`data-readonly`、`data-invalid`、`data-focused` | 状态，存在即生效 |
| 根元素 `.vt-slider` | `data-show-ticks` | `always` 表示刻度常显 |
| 根元素 `.vt-slider` | `data-has-labels` | 存在刻度文案 |
| 容器 `.vt-slider__container` | `data-vt-part="slider-container"` | 交互区域 |
| 轨道 `.vt-slider__track` | `data-vt-part="slider-track"` | 轨道 |
| 滑块 `.vt-slider__thumb` | `data-vt-part="slider-thumb"`、`data-vt-thumb` | `start` / `stop`（区间滑块） |
| 刻度 `.vt-slider__tick` | `data-filled`、`data-first`、`data-last` | 刻度状态 |

默认皮肤类名：`.vt-slider`、`.vt-slider__prepend`、`.vt-slider__control`、`.vt-slider__container`、`.vt-slider__track`、`.vt-slider__track-background`、`.vt-slider__track-fill`、`.vt-slider__ticks`、`.vt-slider__tick`、`.vt-slider__tick-label`、`.vt-slider__thumb`、`.vt-slider__thumb-surface`、`.vt-slider__thumb-label`、`.vt-slider__details`、`.vt-slider__message`、`.vt-slider__append`；区间滑杆额外带 `.vt-range-slider`。

### 无头组件

滑杆的内核（步长换算、刻度解析、拖动与键盘交互）位于 `@vuetique/ui` 内部模块 `components/slider.ts`，未作为无头组件对外导出——滑块的 DOM 结构与 Vuetify 强绑定，独立拆分的收益有限。

## 进阶说明

### 与 Vuetify 的差异

- 区间滑杆始终按 `start ≤ stop` 归一（Vuetify 允许外部传入倒序区间）。
- 未实现 Vuetify 的 `strict` 属性：区间滑杆始终不允许起点超过终点。
- `hideDetails` 默认 `'auto'`（无错误信息时不渲染详情区），与 默认主题全局默认一致。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Form 表单校验](/components/form)
- [FormField 表单字段](/components/formfield)
- [Switch 开关](/components/switch)
- [设计令牌](/guide/tokens)
