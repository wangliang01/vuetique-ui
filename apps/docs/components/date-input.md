# DateInput 日期输入

输入框 + 日历弹层二合一：点开选择，也可以直接手输日期，适合放在表单里。

## 何时使用

- **表单里的日期字段**：需要 `label`、`rules`、`clearable` 等完整输入框能力。
- **既要点击选择又要手输**：用户可以直接键入 `2026-12-25`。
- **希望确认后再生效**：默认先在面板里点选草稿，点「确定」才写回。

## 安装

```ts
import { VtDateInput } from '@vuetique/ui'
```

## 基础用法

<Demo src="date-input/basic" title="基础用法">

最简写法只绑定 `v-model`：输入框显示格式化日期（`zh-CN` 为 `2026/12/25`），点击输入框或前置日历图标打开面板；面板与输入框左对齐、贴在下方。

默认是**草稿模式**：面板里的选择只是草稿，点「确定」才写回 `v-model` 并关闭，点「取消」/ 点外部 / 按 `Esc` 都会丢弃草稿。`clearable` 会在有值时显示清空按钮，清空后单选触发 `null`、多选触发 `[]`。

`label`、`rules`、`hint`、`clearable`、`variant`、`density` 等未列在下方 API 表的属性都会透传给内部的 [TextField](/components/text-field)。

</Demo>

## 常见场景

### 区间选择

<Demo src="date-input/range" title="区间选择（multiple='range'）">

`multiple="range"` 时 `v-model` 是 `Date[]`（起点到终点的每一天），输入框显示「起点 - 终点」；`multiple` 传数字时是最多可选天数，输入框显示「已选 N 个」（取 `locale.datePickerItemsSelected`）。

</Demo>

### 多选与即时生效

<Demo src="date-input/modes" title="多选与 hide-actions">

`hide-actions` 隐藏「取消 / 确定」操作栏，变成**选中即写回**：单选选完立即关闭面板，多选 / 区间保持打开继续选。多选达到上限后其余日期置灰。

</Demo>

### 表单校验与手动输入

<Demo src="date-input/validation" title="VtForm + rules 与手输">

面板关闭时按 `Enter` 打开面板；面板打开时按 `Enter` 会解析输入框文本并写回（支持 `2026-12-25`、`2026/12/25`、`2026.12.25`、`2026年12月25日`）。解析失败时恢复为上一次的显示文本。`rules` 走内部 TextField 的校验，可直接放进 [Form](/components/form) / [FormField](/components/formfield)。

</Demo>

## 无障碍

- 输入框是内部 TextField 的原生 `<input>`，`label`、错误提示、`clearable` 按钮等无障碍语义由 TextField 提供；字段根元素带 `aria-haspopup="menu"` 与 `aria-expanded`（面板打开时为 `true`）。
- 前置日历图标与输入框区域都可点击打开面板；`disabled` / `readonly` 时不会打开。
- 面板内是完整的 [DatePicker](/components/date-picker)：`role="grid"`、roving tabindex、方向键 / `Home` / `End` / `PageUp` / `PageDown` 与 `aria-label` 都一致。
- 「取消」「确定」是原生按钮（VtBtn）；`Esc` 关闭面板并丢弃草稿，焦点留在输入框。

## API

### VtDateInput

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `Date \| Date[] \| string \| number \| null` | —（非受控） | 选中日期：单选 `Date`，多选 / 区间 `Date[]`；也接受可解析字符串；配合 `v-model` 使用 |
| `multiple` | `boolean \| number \| string` | `false` | 多选：`true` 不限数量，数字为上限，`'range'` 为区间选择 |
| `min` | `Date \| string \| number \| null` | `null` | 最小可选日期（按天比较） |
| `max` | `Date \| string \| number \| null` | `null` | 最大可选日期（按天比较） |
| `allowedDates` | `(Date \| string \| number)[] \| ((date: Date) => boolean)` | — | 允许选择的日期 |
| `displayValue` | `Date \| string \| number \| null` | `null` | 未选值时的初始显示日期（决定默认月份） |
| `hideActions` | `boolean` | `false` | 隐藏「取消 / 确定」操作栏：选中即写回，单选立即关闭面板，多选 / 区间保持打开 |
| `hideHeader` | `boolean` | `true` | 隐藏选择器的标题与头部（Vuetify VDateInput 默认隐藏） |
| `showWeek` | `boolean` | `false` | 显示周序号列 |
| `showAdjacentMonths` | `boolean` | `false` | 显示相邻月份的日期 |
| `hideWeekdays` | `boolean` | `false` | 隐藏星期表头 |
| `weeksInMonth` | `'static' \| 'dynamic'` | `'dynamic'` | `dynamic` 按需 4–6 行（Vuetify VDateInput 默认）；`static` 固定 6 行 |
| `firstDayOfWeek` | `number \| string` | —（按 `locale` 推导） | 每周第一天（`0` 周日 … `6` 周六） |
| `locale` | `string` | `'zh-CN'` | 显示格式与星期名使用的 BCP 47 地区码 |
| `prependIcon` | `string` | 内置日历图标 | 前置图标 |
| `placeholder` | `string` | 取 `locale.dateInputPlaceholder` | 输入框占位文本 |
| `title` | `string` | 取 `locale.datePickerTitle` | 选择器标题（`hideHeader` 为 `false` 时显示） |
| `okText` / `cancelText` | `string` | 取 `locale.datePickerOk` / `datePickerCancel` | 「确定」「取消」按钮文案 |
| `color` | `string` | `'primary'` | 强调色，透传给内部 TextField 与 DatePicker |
| `disabled` | `boolean` | `false` | 禁用输入与面板 |
| `readonly` | `boolean` | `false` | 只读：可看不可改 |

其他属性（`label`、`rules`、`hint`、`clearable`、`variant`、`density` 等）透传给内部的 [TextField](/components/text-field)；`class` 与 `style` 留在根元素。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | 单选 `Date \| null`；多选 / 区间 `Date[]` | 值变化时触发（草稿模式下点「确定」才触发；`hideActions` 时选中即触发） |

### 数据属性与部件

| 部件 | 选择器 | 数据属性与状态 |
| --- | --- | --- |
| 根元素 | `.vt-date-input` | `data-vt-part="date-input"`、`data-open`（面板打开时）、`data-disabled`、`data-readonly` |
| 输入框 | `.vt-text-field` | 内部 TextField 的部件与状态（`data-vt-part="text-field"` 等）；带 `aria-haspopup="menu"`、`aria-expanded` |
| 面板 | `.vt-date-input__menu` | 弹出层的内容容器（VtMenu 的 `content-class`） |
| 日期选择器 | `.vt-date-input__picker` | 内部 `VtDatePicker`，部件见 [DatePicker 数据属性与部件](/components/date-picker#数据属性与部件) |
| 取消 / 确定 | `.vt-date-input__action-cancel` / `.vt-date-input__action-ok` | `hideActions` 时不渲染 |

## 进阶说明

### 两种写回模式

| 模式 | 条件 | 行为 |
| --- | --- | --- |
| 草稿模式 | 默认（`hideActions` 为 `false`） | 面板内选择只改草稿；「确定」写回并关闭，「取消」/ 点外部 / `Esc` 丢弃 |
| 即时模式 | `hideActions` | 选中即触发 `update:modelValue`；单选立即关闭面板，多选 / 区间保持打开 |

### 显示文本与手输格式

| 场景 | 显示文本 |
| --- | --- |
| 单选 | `keyboardDate` 格式，`zh-CN` 下为 `2026/12/25` |
| 多选（`multiple` 为 `true` 或数字） | `locale.datePickerItemsSelected`，默认「已选 N 个」 |
| 区间（`multiple="range"`） | 「起点 - 终点」，如 `2026/12/10 - 2026/12/13` |
| 清空 / 未选 | 空字符串（显示 `placeholder`） |

手动输入的接受格式：`2026-12-25`、`2026/12/25`、`2026.12.25`、`2026年12月25日`（月 / 日可不补零）。

> 当前实现对齐 Vuetify 3.6 labs `VDateInput` 的核心子集，未包含：Vuetify 的 `VConfirmEdit` 通用封装、日历图标以外的输入模式切换（点击切换到手输模式的图标）、`landscape` 布局。与 Vuetify 的差异：输入框由本库 `VtTextField` 提供（而非 `VTextField`），其余属性透传即可。

## 常见问题

### 为什么选完日期没有立刻更新？

默认是草稿模式，要点「确定」才写回。想要选中即写回：加 `hide-actions`。

### 为什么面板上没有标题？

`hideHeader` 默认 `true`（与 Vuetify VDateInput 一致），需要标题时设 `:hide-header="false"`，再用 `title` 改文案。

### 支持无障碍和键盘操作吗？

支持。输入框自带 `aria-haspopup` / `aria-expanded`，面板内沿用 DatePicker 的网格 ARIA 与键盘导航；`Enter` 打开面板或提交手输文本，`Esc` 关闭并丢弃草稿。

## 另请参阅

- [DatePicker 日期选择器](/components/date-picker)
- [TimePicker 时间选择器](/components/time-picker)
- [TextField 文本输入框](/components/text-field)
- [Form 表单校验](/components/form)
