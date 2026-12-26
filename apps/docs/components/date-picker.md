# DatePicker 日期选择器

日历面板上点选日期：单选、多选（可限数量）、起止区间，附带周序号、月份与年份视图。

## 何时使用

- **表单里的日期字段**：只需要一个日历面板时直接放 DatePicker；需要输入框 + 弹层的完整表单体验用 [DateInput](/components/date-input)。
- **排班、预约、活动**：一次选多天或一段连续日期。
- **嵌在弹窗 / 抽屉 / 下拉里**：面板自带标题、翻月与视图切换。

## 安装

```ts
import { VtDatePicker } from '@vuetique/ui'
```

## 基础用法

<Demo src="date-picker/basic" title="基础用法">

最简写法只绑定 `v-model`。默认是月视图：上方是标题与头部（显示所选日期，未选时显示 `header` 文案），中间是月份按钮、视图切换按钮与翻月按钮，下方是日期网格。

单选时 `v-model` 是 `Date`（清空后为 `undefined`）；不传 `modelValue` 时为非受控，组件维护内部值并照常触发 `update:modelValue`。`locale` 决定星期名与日期格式（默认 `zh-CN`）；每周第一天按 `locale` 推导（`zh-CN` 为周一），也可以用 `firstDayOfWeek` 显式指定（`0` 周日 … `6` 周六）。

</Demo>

## 常见场景

### 多选与上限

<Demo src="date-picker/multiple" title="多选（上限 3 天）">

`multiple` 传 `true` 不限数量，传数字时达到上限后其余日期置灰不可选，已选日期仍可点击取消；`v-model` 变成 `Date[]`，按点击顺序保存。

</Demo>

### 区间选择

<Demo src="date-picker/range" title="区间选择">

`multiple="range"` 时第一次点击设起点，第二次点击设终点；`v-model` 输出从起点到终点的**每一天**（升序 `Date[]`，起点为当天 00:00、终点为当天 23:59:59.999、中间日期为当天 00:00）。反向点击（终点早于起点）会自动对齐；只选了一个日期时再点同一天会清空区间；区间选完后再点一次，则以新日期重新开始。

</Demo>

### 限制可选范围

<Demo src="date-picker/constraints" title="min / max 与 allowedDates">

`min` / `max` 按天比较（忽略时分秒），范围外的日期置灰不可选，翻月按钮到达边界后自动禁用。`allowedDates` 可传日期数组或 `(date) => boolean`；未选值时的初始视图也会参考它。`min`、`max`、`allowedDates` 与 `disabled` 叠加生效。

</Demo>

### 周序号与网格形态

<Demo src="date-picker/show-week" title="显示周序号">

`show-week` 在日期网格左侧加一列周序号（按 Vuetify `getWeek` 算法计算，面板宽度从 328px 变为 368px）。`weeksInMonth` 默认 `static`（固定 6 行 42 格），设为 `dynamic` 时按月份需要显示 4–6 行；`showAdjacentMonths` 显示相邻月份的日期（默认隐藏），`hideWeekdays` 隐藏星期表头，`weekdays` 只保留指定的星期（`0` 周日 … `6` 周六）。

</Demo>

### 月份 / 年份视图

<Demo src="date-picker/view-mode" title="v-model:view-mode">

点击月份文字进入月份视图，点击右上角图标进入年份视图；再点一次回到月视图。`viewMode` 支持 `'month'` / `'months'` / `'year'`，可用 `v-model:view-mode` 受控；`month`（`0–11`）与 `year` 也可单独用 `v-model:month`、`v-model:year` 控制当前翻到的年月。在月份 / 年份视图中点击头部可以快速回到月视图。

</Demo>

### 禁用与只读

<Demo src="date-picker/states" title="disabled 与 readonly">

`disabled` 完全不可交互（翻月、视图切换与选择都禁用）；`readonly` 仍可翻月与切换视图查看，但不能选择日期。

</Demo>

## 无障碍

- 日期网格是 `role="grid"`，每行 `role="row"`；星期表头为 `role="columnheader"`，`aria-label` 是星期全称；日期格为 `role="gridcell"` 并带 `aria-selected`。
- 每一天是原生 `<button>`：`aria-label` 为完整日期（`zh-CN` 如「2026年12月25日星期五」），今天带 `aria-current="date"`，不可选日期带 `aria-disabled="true"`。
- 网格内使用 roving tabindex（只有当前可聚焦的那一天 `tabindex="0"`）：方向键移动一天 / 一周，`Home` / `End` 跳到当前可见周的首尾，`PageUp` / `PageDown` 翻一月，按住 `Shift` 翻一年；焦点跨月时会自动翻页。
- 翻月按钮的 `aria-label` 取 `locale.datePickerPrevMonth` / `datePickerNextMonth`（默认「上个月」「下个月」）；视图切换按钮带 `aria-expanded`，`aria-label` 随当前视图取 `datePickerSwitchYear` / `datePickerSwitchMonth`。
- 月份 / 年份视图里的每个选项是 `aria-pressed` 的原生按钮，当前选中的带 `data-selected`。
- 聚焦时显示 2px 焦点环；`disabled` 时所有按钮禁用并忽略交互，`readonly` 时网格 `aria-readonly="true"`。

## API

### VtDatePicker

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `Date \| Date[] \| string \| number \| null` | —（非受控） | 选中日期：单选为 `Date`，多选 / 区间为 `Date[]`；也接受可解析的日期字符串或时间戳；配合 `v-model` 使用 |
| `multiple` | `boolean \| number \| string` | `false` | 多选：`true` 不限数量，数字为上限，`'range'` 为区间选择 |
| `min` | `Date \| string \| number \| null` | `null` | 最小可选日期（按天比较） |
| `max` | `Date \| string \| number \| null` | `null` | 最大可选日期（按天比较） |
| `allowedDates` | `(Date \| string \| number)[] \| ((date: Date) => boolean)` | — | 允许选择的日期；空数组表示不限制 |
| `displayValue` | `Date \| string \| number \| null` | `null` | 未选值时的初始显示日期（决定默认月份） |
| `month` | `number \| string` | —（当前月） | 当前月份 `0–11`；可用 `v-model:month` 受控 |
| `year` | `number \| string` | —（当前年） | 当前年份；可用 `v-model:year` 受控 |
| `viewMode` | `'month' \| 'months' \| 'year'` | —（`'month'`） | 当前视图；可用 `v-model:view-mode` 受控 |
| `header` | `string` | 取 `locale.datePickerHeader` | 未选日期时头部显示的文案 |
| `title` | `string` | 取 `locale.datePickerTitle` | 标题文案 |
| `hideHeader` | `boolean` | `false` | 隐藏标题与头部区域 |
| `showAdjacentMonths` | `boolean` | `false` | 显示相邻月份的日期（默认隐藏，仍占位） |
| `showWeek` | `boolean` | `false` | 显示周序号列 |
| `hideWeekdays` | `boolean` | `false` | 隐藏星期表头 |
| `weekdays` | `number[]` | `[0, 1, 2, 3, 4, 5, 6]` | 要显示的星期（`0` 周日 … `6` 周六）；非法值被过滤，全部无效时回退为全部显示 |
| `firstDayOfWeek` | `number \| string` | —（按 `locale` 推导） | 每周第一天（`0` 周日 … `6` 周六） |
| `weeksInMonth` | `'static' \| 'dynamic'` | `'static'` | `static` 固定 6 行（42 天），`dynamic` 按需 4–6 行 |
| `prevIcon` / `nextIcon` / `modeIcon` | `string` | 内置图标（可用 `$name` 引用默认图标表） | 翻月与视图切换图标 |
| `color` | `string` | `'primary'` | 强调色：语义色（`primary` / `secondary` / `success` / `info` / `warning` / `danger` / `error`）或任意 CSS 颜色 |
| `elevation` | `number \| string` | `2` | 阴影档位 0–24，对应 `--vt-elevation-*`；0 移除阴影，越界或非法值回退 2 |
| `locale` | `string` | `'zh-CN'` | 格式化与星期名使用的 BCP 47 地区码 |
| `disabled` | `boolean` | `false` | 禁用全部交互 |
| `readonly` | `boolean` | `false` | 只读：可翻页查看，不可选择日期 |

其他属性（`class`、`style`、`id`、`aria-*`、`data-*` 等）透传到根元素。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | 单选 `Date`（清空为 `undefined`）；多选 / 区间 `Date[]` | 选择变化时触发 |
| `update:viewMode` | `'month' \| 'months' \| 'year'` | 视图切换时触发 |
| `update:month` | `number`（`0–11`） | 当前月份变化时触发（含键盘跨月、选中跨月日期） |
| `update:year` | `number` | 当前年份变化时触发 |

| 插槽 | 参数 | 说明 |
| --- | --- | --- |
| `title` | — | 替换标题文案 |
| `header` | `{ header: string }` | 替换头部内容；默认未选时显示 `header`，已选时显示日期或「已选 N 个」 |
| `actions` | — | 面板底部的操作区（默认不渲染，提供插槽后才出现） |

### 数据属性与部件

| 部件 | 选择器 | 数据属性与状态 |
| --- | --- | --- |
| 根元素 | `.vt-date-picker` | `data-vt-part="date-picker"`、`data-view-mode`、`data-disabled`、`data-readonly`、`data-show-week`、`data-elevation` |
| 标题 | `.vt-date-picker__title` | `data-vt-part="date-picker-title"` |
| 头部 | `.vt-date-picker__header` | `data-vt-part="date-picker-header"`；内容 `.vt-date-picker__header-content`（非月视图时为可点按钮，带 `data-clickable`） |
| 控件区 | `.vt-date-picker__controls` | `data-vt-part="date-picker-controls"` |
| 月份按钮 | `.vt-date-picker__month-btn` | `data-vt-part="date-picker-month-btn"`，文本为「2026年12月」 |
| 视图切换按钮 | `.vt-date-picker__mode-btn` | `data-vt-part="date-picker-mode-btn"`、`aria-expanded` |
| 上一月 / 下一月 | `.vt-date-picker__nav-btn` | `data-vt-part="date-picker-prev"` / `date-picker-next` |
| 月份视图 | `.vt-date-picker__months` | `data-vt-part="date-picker-months"`、`role="group"` |
| 月份 / 年份选项 | `.vt-date-picker__option` | `data-vt-part="date-picker-month-option"` / `date-picker-year`、`data-selected`、`aria-pressed` |
| 月视图 | `.vt-date-picker__month` | `data-vt-part="date-picker-month"` |
| 周序号列 | `.vt-date-picker__weeks` | `data-vt-part="date-picker-weeks"`；每格 `data-vt-part="date-picker-week-number"` |
| 日期网格 | `.vt-date-picker__days` | `data-vt-part="date-picker-grid"`、`role="grid"`、`aria-label`、`aria-readonly`、`aria-disabled` |
| 日期格 | `.vt-date-picker__day` | `role="gridcell"`、`aria-selected`、`data-selected` / `data-today` / `data-adjacent` / `data-hidden` |
| 日期按钮 | `.vt-date-picker__day-btn` | `data-vt-part="date-picker-day"`、`data-iso`（`YYYY-MM-DD`）、`data-selected` / `data-today` / `data-adjacent` / `data-disabled`、`aria-label`、`aria-current`、`aria-disabled`、`tabindex` |
| 操作区 | `.vt-date-picker__actions` | `data-vt-part="date-picker-actions"`，仅提供 `actions` 插槽时渲染 |

## 进阶说明

### 组件组成

| 部件 | 对应 Vuetify | 说明 |
| --- | --- | --- |
| 头部 | `VDatePickerHeader` | 显示所选日期 / `header` 文案；月份、年份视图中可点击返回月视图 |
| 控件区 | `VDatePickerControls` | 月份按钮、视图切换按钮、翻月按钮 |
| 月历网格 | `VDatePickerMonth` | 按 `firstDayOfWeek` 与 `weekdays` 生成网格，可选周序号列 |
| 月份 / 年份视图 | `VDatePickerMonths` / `VDatePickerYears` | 2 列月份、3 列年份 |
| 根容器 | `VPicker` | 宽度、圆角、阴影、标题与操作区 |

### 默认样式与 Vuetify 映射

| 项目 | 取值 | 来源 |
| --- | --- | --- |
| 面板宽度 | 328px；`show-week` 时 368px | Vuetify `VDatePicker` |
| 圆角 | `--vt-radius-xs`（4px） | Vuetify `VPicker` |
| 默认阴影 | `--vt-elevation-2` | Vuetify `$date-picker-elevation: 2` |
| 头部高度 / 文字 | 70px / 32px | Vuetify `VDatePickerHeader` |
| 日期格 / 按钮 | 40px × 40px / 36px 圆 | Vuetify `VDatePickerMonth` |
| 月份 / 年份区高度 | 288px | Vuetify `VDatePickerMonths` / `VDatePickerYears` |
| 月份列 / 年份列 | 2 列 / 3 列 | Vuetify `VDatePickerMonths` / `VDatePickerYears` |

样式源码只使用 `--vt-*` 语义令牌与 `data-*` 钩子；强调色通过根元素内联的 `--vt-date-picker-accent*` 变量覆盖。

> 当前实现为 Vuetify `VDatePicker` 的核心子集，未包含：`landscape` 布局、Vuetify 的过渡动画、`header` 的 `prepend` / `append` 插槽、`next-icon` / `prev-icon` 之外的自定义图标插槽。日期格式遵循 `Intl.DateTimeFormat` 与 Vuetify 同名格式（`keyboardDate`、`normalDateWithWeekday`、`fullDateWithWeekday`、`monthAndYear` 等）。

## 常见问题

### 为什么区间输出的数组里有中间日期？

这是对齐 Vuetify `multiple="range"` 的语义：区间值就是起点到终点的全部日期，方便直接渲染日程或计算天数。只需要起止两项时取 `list[0]` 与 `list[list.length - 1]`。

### 怎么修改宽度、圆角或颜色？

宽度与圆角由 `--vt-*` 令牌和组件样式驱动；强调色传 `color`（语义色或任意 CSS 颜色），全局配色与圆角通过 [主题定制](/guide/theming) 修改。

### 支持无障碍和键盘操作吗？

支持。组件使用 ARIA 网格语义与 roving tabindex，具体按键见上方「无障碍」一节。

## 另请参阅

- [DateInput 日期输入](/components/date-input)
- [TimePicker 时间选择器](/components/time-picker)
- [设计令牌](/guide/tokens)
- [主题](/guide/theming)
