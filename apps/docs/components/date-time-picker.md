# DateTimePicker 日期时间选择

基于 flatpickr 的日期时间选择输入框：外置标签 + 输入框外壳 + 日历弹层，可选日期、时间、日期时间、多个日期、日期区间，或把日历常驻在页面里。

## 何时使用

- **表单里的日期 / 时间字段**：统一的只读输入框，点击弹出日历。
- **只选时间**：`enableTime + noCalendar`，面板只剩小时 / 分钟。
- **多选或区间**：`mode: 'multiple' | 'range'`。
- **日历常驻**：`inline: true`，不弹层，日历固定渲染在输入框下方。

## 安装

```ts
import { VtDateTimePicker } from '@vuetique/ui'
```

`flatpickr` 是 `@vuetique/ui` 的依赖，无需单独安装。

## 基础用法

<Demo src="date-time-picker/basic" title="Basic">

`v-model` 绑定 flatpickr 按 `dateFormat`（默认 `Y-m-d`）格式化后的字符串。点击输入框弹出日历，选中后写回输入框并自动收起。

</Demo>

## 常见场景

### 只选时间

<Demo src="date-time-picker/time-picker" title="Time Picker">

`config: { enableTime: true, noCalendar: true, dateFormat: 'H:i' }`：隐藏日历，只保留小时 / 分钟输入，回写 `HH:mm`。

</Demo>

### 日期与时间

<Demo src="date-time-picker/date-and-time" title="Date and Time">

`enableTime: true` 在日历下方加一行时间输入，`dateFormat: 'Y-m-d H:i'` 决定回写格式。

</Demo>

### 选择多个日期

<Demo src="date-time-picker/multiple-dates" title="Multiple Dates">

`mode: 'multiple'`：点选的多个日期以 `, ` 拼接回写，日历保持打开，直到再次点击输入框或点击空白处。

</Demo>

### 日期区间

<Demo src="date-time-picker/range" title="Range">

`mode: 'range'`：先点起点再点终点，回写 `起点 to 终点`。

</Demo>

### 人性化格式

<Demo src="date-time-picker/human-friendly" title="Human Friendly">

`dateFormat: 'F j, Y'` 输出 `December 26, 2026` 这样的可读日期。

</Demo>

### 禁用日期区间

<Demo src="date-time-picker/disabled-range" title="Disabled Range">

`config.disable` 传 `{ from, to }` 区间后，该区间内的日期变灰不可选。示例禁用本月 20–25 号（按当前月份动态计算）。

</Demo>

### 内联日历

<Demo src="date-time-picker/inline" title="Inline">

`config: { inline: true }`：不弹层，日历固定渲染在输入框下方；输入框只负责展示当前值。

</Demo>

## 无障碍

- `VtLabel` 的 `for` 指向输入框 `id`（未传 `id` 时自动生成 `vt-date-time-picker-…`）。
- 输入框只读（`readonly`），`aria-describedby` / `aria-invalid` 取自 `VtTextField` 的提示与校验状态；`disabled` 时输入框同步禁用，点击不会展开日历。
- 日历面板由 flatpickr 渲染，支持键盘操作（方向键移动、`Enter` 选择、`Esc` 收起）；上 / 下月按钮与日期格由 flatpickr 输出可访问名称，翻月箭头是内置的 `aria-hidden` SVG。

## API

### VtDateTimePicker

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string \| null` | `null` | 当前值：flatpickr 按 `dateFormat` 格式化后的字符串；多选按 `, ` 拼接，区间为「起点 to 终点」 |
| `label` | `string` | — | 外置标签文字（`VtLabel`，`for` 关联到输入框） |
| `placeholder` | `string` | — | 占位文字 |
| `config` | flatpickr `Options` | — | 原样透传给 flatpickr（`prevArrow` / `nextArrow` 固定为内置箭头，其余如 `enableTime`、`noCalendar`、`dateFormat`、`mode`、`disable`、`inline` 都生效）；响应式更新会同步到已创建的实例 |
| `variant` | `'outlined' \| 'underlined' \| 'plain' \| 'solo' \| 'filled'` | `'outlined'` | 输入框外壳变体 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'comfortable'` | 输入框密度 |
| `hideDetails` | `boolean \| 'auto'` | `'auto'` | 隐藏下方提示 / 错误区域 |
| `prefix` / `suffix` | `string` | — | 前置 / 后置文字 |
| `type` | `string` | `'text'` | 输入框 `type` |
| `autofocus` | `boolean` | `false` | 挂载后自动聚焦 |
| `counter` | `boolean \| number \| string` | — | 计数器（透传 `VtTextField`） |
| `counterValue` | `(value: string \| null) => number \| string` | — | 自定义计数器数值 |
| `persistentPlaceholder` | `boolean` | `false` | 始终显示占位文字 |
| `persistentCounter` | `boolean` | `false` | 始终显示计数器 |

其余属性按用途分流：

- `class`、`style` 落在根元素 `.vt-date-time-picker` 上；
- `id` 同时用于输入框 `id` 与标签 `for`（不传时自动生成）；
- 原生输入框属性 `name`、`autocomplete`、`autocapitalize`、`spellcheck`、`inputmode`、`min`、`max`、`step`、`tabindex` 落到 `<input>` 上；
- 其余（`disabled`、`clearable`、`rules`、`hint`、`messages`、`errorMessages` …）全部交给 `VtTextField`，校验与提示行为与 [TextField](/components/text-field) 一致。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 选中日期变化时触发，值为格式化后的日期字符串 |
| `update:focused` | `boolean` | 透传 `VtTextField` 的聚焦状态 |
| `click:control` / `mousedown:control` | `MouseEvent` | 透传 `VtTextField` 的输入区点击 / 按下 |
| `click:clear` | `Event` | 点击清空按钮后触发；在此之前先触发 `update:modelValue ''` |

### config 常用项

| 配置 | 说明 | 示例 |
| --- | --- | --- |
| `enableTime` | 显示时间输入行 | `true` |
| `noCalendar` | 隐藏日历（配合 `enableTime` 只选时间） | `true` |
| `dateFormat` | 回写与展示格式：`Y` 年、`m` 月、`d` 日、`H` 时、`i` 分、`F` 英文月全称、`j` 不补零的日 | `'Y-m-d H:i'`、`'F j, Y'`、`'H:i'` |
| `mode` | 单选 / 多选 / 区间 | `'multiple'`、`'range'` |
| `disable` | 禁用日期：单个日期、数组或 `{ from, to }` 区间 | `[{ from: '2026-12-20', to: '2026-12-25' }]` |
| `inline` | 日历常驻在输入框下方，不弹层 | `true` |
| `defaultDate` | 初始日期；不传时由 `modelValue` 提供 | |

完整配置见 [flatpickr Options](https://flatpickr.js.org/options/)。

### 数据属性与部件

| 部件 | 选择器 | 说明 |
| --- | --- | --- |
| 根元素 | `.vt-date-time-picker` | `class` / `style` 落在这里 |
| 标签 | `.vt-date-time-picker__label` | `VtLabel` |
| 输入框外壳 | `.vt-date-time-picker__field` | `VtTextField`（`data-variant`、`data-density`、`data-active`、`data-disabled` 等状态） |
| 只读输入框 | `.vt-date-time-picker__input` | 原生 `<input readonly>`，flatpickr 绑定它 |
| 日历面板 | `.flatpickr-calendar` | 弹层模式挂在 `<body>` 下，展开时带 `.open` |
| 内联挂载点 | `.vt-date-time-picker__inline` | 仅 `config.inline` 时渲染，日历紧跟在其后 |

## 进阶说明

### 主题与暗色

日历面板挂在 `<body>` 下，拿不到输入框所在位置的主题类，所以组件会在日历就绪、展开以及页面主题变化时，从触发元素向上找最近的 `.vt-theme-dark` / `.vt-theme-light` / `[data-vt-theme]` 祖先，把主题类同步到日历容器上：

- 管理后台模板：同步的是 `<html>` 上的 `vt-theme-dark` / `vt-theme-light`；
- 文档站：`Demo` 预览区在暗色模式下会挂 `.vt-theme-dark`。

日历样式全部使用 `--vt-*` 语义令牌，暗色下背景、文字、阴影自动切换，详见 [主题](/guide/theming)。

### 与管理后台模板的对应关系

管理后台模板的「Date Time Picker」页面用 `AppDateTimePicker`（`vue-flatpickr-component` + `VtLabel` + `VtTextField`）。文档站里 `AppDateTimePicker` 已映射为 `VtDateTimePicker`（同样的 props、事件与 `config` 透传），所以上面 8 个示例与模板官方 Demo 一一对应。唯一的改动在 Disabled Range：当前月份改用 `getMonth() + 1` 计算——原示例的 `toLocaleString('default', { month: '2-digit' })` 在中文环境会返回「12月」，拼出的禁用区间解析失败。在自己的项目里直接写：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { VtDateTimePicker } from '@vuetique/ui'

const date = ref('')
</script>

<template>
  <VtDateTimePicker v-model="date" label="Default" placeholder="Select date" />
</template>
```

与模板原版的差异：

- 直接集成 flatpickr，不依赖 `vue-flatpickr-component`；
- 上 / 下月箭头用内置 SVG，不依赖 tabler 图标字体；
- 组件不读取模板的 `useThemeMode`，改为从 DOM 祖先读主题类，脱离模板也能用。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角；输入框外壳的变体与密度用 `variant`、`density` 属性切换。

### v-model 拿到的是什么？

`update:modelValue` 是 flatpickr 的 `dateStr`：按 `dateFormat` 格式化后的字符串（多选为 `a, b`，区间为 `起点 to 终点`，清空为 `''`）。需要 `Date` 对象时，在 `config.onChange(dates, dateStr)` 里读 `dates`，组件会在调用完你的 hook 后再触发 `update:modelValue`。

### 为什么日历没有跟着页面变暗色？

组件只认 DOM 祖先上的 `.vt-theme-dark` / `.vt-theme-light` / `[data-vt-theme="dark|light"]`。如果项目用的是别的主题标记方式，可以在挂载后切换 `<html>` 上的这两个类，或在外层容器加 `data-vt-theme="dark"`。

## 另请参阅

- [TextField 文本输入框](/components/text-field)
- [FormField 表单字段](/components/formfield)
- [ColorPicker 颜色选择器](/components/color-picker)
- [flatpickr 文档](https://flatpickr.js.org/)
