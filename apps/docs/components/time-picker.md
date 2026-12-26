# TimePicker 时间选择器

在圆形表盘上点选或拖动选时间，支持 12 / 24 小时制、秒、允许值与时间区间限制。

## 何时使用

- **预约、排班、营业时间**：表单里需要一个直观的时间选择面板。
- **需要精确到分钟或秒**：`useSeconds` 直接打开秒段。
- **只允许部分时段可选**：用 `allowedHours` / `allowedMinutes` 或 `min` / `max` 限定。

## 安装

```ts
import { VtTimePicker } from '@vuetique/ui'
```

## 基础用法

<Demo src="time-picker/basic" title="基础用法">

最简写法只绑定 `v-model`。上方是小时 / 分钟按钮与时段切换，下方是圆形表盘：点刻度或按住拖动到目标位置后松开即可改值。选完小时会自动推进到分钟段。

`v-model` 始终是 24 小时制的 `HH:mm` 字符串（不传时为非受控）；默认显示格式是 `ampm`（12 小时表盘 + 上午 / 下午按钮），选中值仍以 24 小时制输出。也接受 `h:mm am` / `h:mm pm` 字符串或 `Date` 作为初始值。

</Demo>

## 常见场景

### 24 小时制

<Demo src="time-picker/format-24hr" title="format 24hr">

`format="24hr"` 使用双层表盘：外圈 0–11、内圈 12–23（内圈半径缩进到 0.62），时段按钮隐藏。

</Demo>

### 显示秒

<Demo src="time-picker/seconds" title="use-seconds">

`use-seconds` 在时间按钮里增加秒段，表盘依次经过小时 → 分钟 → 秒，`v-model` 输出 `HH:mm:ss`。

</Demo>

### 限制可选时间

<Demo src="time-picker/allowed" title="min / max 与 allowedMinutes">

`min` / `max` 传 `HH:mm` 或 `HH:mm:ss`，范围外的刻度置灰不可选。`allowedHours`、`allowedMinutes`、`allowedSeconds` 可传数字数组或 `(value) => boolean`；三者与 `min` / `max` 叠加生效（请按 24 小时制传值）。

</Demo>

### 时段按钮放进标题行

<Demo src="time-picker/ampm-in-title" title="ampm-in-title">

`ampm-in-title` 把上午 / 下午切换按钮移到标题行右侧；`title` 自定义标题（默认取 `locale.timePickerTitle`），`color` 换强调色。

</Demo>

### 只读

<Demo src="time-picker/readonly" title="readonly">

`readonly` 下时间按钮与表盘都不可改值；`disabled` 则进一步禁用全部交互并降低不透明度。

</Demo>

## 无障碍

- 表盘是 `role="slider"` 且可聚焦：`aria-label` 为当前段名（「小时」「分钟」「秒」，取 `locale.timePickerHour` 等），`aria-valuemin` / `aria-valuemax` / `aria-valuenow` 描述当前刻度，`aria-valuetext` 同时播报段名与值。
- 表盘键盘操作：方向键（上 / 右加一格，下 / 左减一格，跳过不允许的值），`Home` / `End` 跳到首个 / 末个允许值；`disabled` 与 `readonly` 时忽略按键，`disabled` 时 `tabindex="-1"`。
- 小时 / 分钟 / 秒按钮是原生 `<button>`，带 `aria-pressed` 表示当前正在调整的段，`aria-label` 形如「小时 09」。
- 上午 / 下午按钮是 `role="group"`（`aria-label` 取 `locale.timePickerPeriodLabel`）里的两个 `<button>`，带 `aria-pressed` 表示当前时段。
- 聚焦时显示 2px 焦点环；`readonly` 时表盘带 `aria-readonly="true"`。

## API

### VtTimePicker

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string \| Date \| null` | —（非受控） | 时间：`HH:mm` / `HH:mm:ss` / `h:mm am` / `h:mm pm` 或 `Date`；配合 `v-model` 使用 |
| `format` | `'ampm' \| '24hr'` | `'ampm'` | `ampm`：12 小时表盘 + 时段切换；`24hr`：双层 24 小时表盘 |
| `useSeconds` | `boolean` | `false` | 显示并输出秒 |
| `allowedHours` | `number[] \| ((hour: number) => boolean)` | — | 允许的小时（24 小时制） |
| `allowedMinutes` | `number[] \| ((minute: number) => boolean)` | — | 允许的分钟 |
| `allowedSeconds` | `number[] \| ((second: number) => boolean)` | — | 允许的秒 |
| `min` | `string` | — | 最小时间，如 `'08:30'` / `'08:30:00'` |
| `max` | `string` | — | 最大时间，如 `'18:00'` / `'18:00:00'` |
| `scrollable` | `boolean` | `false` | 允许滚轮步进表盘（按刻度逐个跳过不允许的值） |
| `ampmInTitle` | `boolean` | `false` | 时段切换按钮放进标题行右侧 |
| `title` | `string` | 取 `locale.timePickerTitle` | 标题文案 |
| `hideHeader` | `boolean` | `false` | 隐藏标题行（`ampmInTitle` 失效，时段按钮回到时间按钮旁） |
| `color` | `string` | `'primary'` | 强调色：语义色（`primary` / `secondary` / `success` / `info` / `warning` / `danger` / `error`）或任意 CSS 颜色 |
| `elevation` | `number \| string` | `2` | 阴影档位 0–24，对应 `--vt-elevation-*`；0 移除阴影，越界或非法值回退 2 |
| `disabled` | `boolean` | `false` | 禁用全部交互 |
| `readonly` | `boolean` | `false` | 只读：时间按钮与表盘不可改值 |

其他属性（`class`、`style`、`id`、`aria-*`、`data-*` 等）透传到根元素。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string`（`HH:mm`，`useSeconds` 时 `HH:mm:ss`，24 小时制） | 时 / 分（及秒）齐全且值变化时触发 |
| `update:hour` | `number \| null` | 小时变化时触发 |
| `update:minute` | `number \| null` | 分钟变化时触发 |
| `update:second` | `number \| null` | 秒变化时触发（`useSeconds`） |
| `update:period` | `'am' \| 'pm'` | 时段切换时触发 |

| 插槽 | 参数 | 说明 |
| --- | --- | --- |
| `title` | — | 替换标题文案 |
| `actions` | — | 面板底部操作区（默认不渲染，提供插槽后才出现） |

### 数据属性与部件

| 部件 | 选择器 | 数据属性与状态 |
| --- | --- | --- |
| 根元素 | `.vt-time-picker` | `data-vt-part="time-picker"`、`data-format`、`data-selecting`（`hour` / `minute` / `second`）、`data-disabled`、`data-readonly`、`data-elevation` |
| 标题行 | `.vt-time-picker__header` | `data-vt-part="time-picker-header"`；标题 `data-vt-part="time-picker-title"` |
| 时段组 | `.vt-time-picker__ampm` | `data-vt-part="time-picker-ampm"`、`role="group"` |
| 上午 / 下午 | `.vt-time-picker__ampm-btn` | `data-vt-part="time-picker-am"` / `time-picker-pm`、`data-selected`、`aria-pressed` |
| 控件区 | `.vt-time-picker__controls` | `data-vt-part="time-picker-controls"` |
| 时间按钮组 | `.vt-time-picker__time` | `data-vt-part="time-picker-time"`、`data-with-seconds` |
| 小时 / 分钟 / 秒 | `.vt-time-picker__time-btn` | `data-vt-part="time-picker-hour"` / `time-picker-minute` / `time-picker-second`、`data-selected`、`aria-pressed`、`aria-label` |
| 表盘 | `.vt-time-picker__clock` | `data-vt-part="time-picker-clock"`、`role="slider"`、`aria-valuemin` / `max` / `now` / `valuetext`、`aria-readonly`、`tabindex` |
| 指针 | `.vt-time-picker__hand` | `data-vt-part="time-picker-hand"`、`data-inner`（指向内圈时） |
| 刻度 | `.vt-time-picker__clock-item` | `data-vt-part="time-picker-clock-item"`、`data-value`、`data-active`、`data-inner`、`data-disabled` |
| 操作区 | `.vt-time-picker__actions` | `data-vt-part="time-picker-actions"`，仅提供 `actions` 插槽时渲染 |

## 进阶说明

### 组件组成

| 部件 | 对应 Vuetify | 说明 |
| --- | --- | --- |
| 标题行 | labs `VTimePickerTitle` | 标题与（可选的）时段切换按钮 |
| 控件区 | labs `VTimePickerControls` | 小时 / 分钟 / 秒按钮与时段切换 |
| 表盘 | labs `VTimePickerClock` | 按刻度生成圆形布局，指针随当前值旋转；支持点击、拖动、滚轮与键盘 |

### 默认样式与 Vuetify 映射

| 项目 | 取值 | 来源 |
| --- | --- | --- |
| 面板宽度 / 内边距 | 328px / 24px | Vuetify labs `VTimePicker` |
| 圆角 / 默认阴影 | `--vt-radius-xs`（4px）/ `--vt-elevation-2` | Vuetify labs `VTimePicker` |
| 标题 | 12px 大写、下边距 20px | labs `VTimePickerTitle` |
| 时间按钮 | 96px × 80px（56px 字）；秒模式 64px × 80px / 40px 字 | labs `VTimePickerControls` |
| 时段按钮 | 52px × 40px（18px 字），上下叠放 | labs `VTimePickerControls` |
| 表盘 / 刻度项 | 256px / 40px（16px 字），指针宽 2px | labs `VTimePickerClock` |
| 内圈半径 | 0.62 | Vuetify `VTimePickerClock` |

样式源码只使用 `--vt-*` 语义令牌与 `data-*` 钩子；强调色通过根元素内联的 `--vt-time-picker-accent*` 变量覆盖。

> 与 Vuetify labs `VTimePicker` 的已知差异：任一字段变化且时 / 分（及秒）齐全时都会更新 `modelValue`（Vuetify 只在分钟 / 秒阶段更新）；ampm 模式下时段切换按钮始终可见（Vuetify 仅在 `ampmInTitle` 时显示）。未包含：`landscape` 布局、Vuetify 的过渡动画。

## 常见问题

### 为什么 v-model 输出的是 24 小时制？

`format` 只影响表盘与按钮的显示方式；`modelValue` 统一为 24 小时制 `HH:mm`（或 `HH:mm:ss`），便于直接提交后端和参与比较，不需要额外转换。

### 表盘上为什么有些刻度点不了？

它们是 `allowedHours` / `allowedMinutes` / `allowedSeconds` 或 `min` / `max` 排除的刻度；键盘与滚轮也会跳过这些值。注意允许值请按 24 小时制传（`13` 表示下午 1 点）。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；另外 `update:hour` / `update:minute` / `update:second` / `update:period` 可单独监听各段变化。

## 另请参阅

- [DatePicker 日期选择器](/components/date-picker)
- [DateInput 日期输入](/components/date-input)
- [设计令牌](/guide/tokens)
- [主题](/guide/theming)
