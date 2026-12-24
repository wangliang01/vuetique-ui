# Checkbox 复选框

用于在一组选项中选择零个或多个值。

## 基础示例

<Demo src="checkbox/basic" title="Basic">

基础复选框。

</Demo>

<Demo src="checkbox/density" title="Density">

调整复选框密度。

</Demo>

<Demo src="checkbox/colors" title="Colors">

自定义复选框颜色。

</Demo>

<Demo src="checkbox/model-as-array" title="Model as array">

使用数组绑定多个选中值。

</Demo>

<Demo src="checkbox/icon" title="Icon">

自定义选中图标。

</Demo>

<Demo src="checkbox/checkbox-value" title="Checkbox Value">

为单个复选框指定选中的值。

</Demo>

<Demo src="checkbox/states" title="States">

展示禁用等不同状态。

</Demo>

<Demo src="checkbox/label-slot" title="Label Slot">

通过插槽自定义标签内容。

</Demo>

<Demo src="checkbox/inline-text-field" title="Inline text-field">

复选框与文本输入框组合。

</Demo>

## 无障碍

- 根元素为 `<button type="button" role="checkbox">`，`aria-checked` 取值为 `true`、`false` 或 `"mixed"`。
- 指示图标隐藏于辅助技术；状态由 `aria-checked` 表达。
- `label` 或 `label` 插槽为复选框提供可访问名称；没有文字时请传入 `aria-label`。
- `disabled` 输出原生 `disabled` 与 `aria-disabled`；`required` 输出 `aria-required`；错误态输出 `aria-invalid`。
- 在 `VtFormField` 内时自动关联 `aria-describedby`。

### 键盘交互

| 按键 | 行为 |
| --- | --- |
| `Space` | 切换选中状态（阻止页面滚动） |
| `Enter` | 切换选中状态（由 `<button>` 原生 click 触发） |
| `Tab` | 聚焦 / 离开 |

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `unknown` | `falseValue` | 受控模型值；`v-model` 使用 `update:modelValue` |
| `label` | `string` | — | 标签文字 |
| `color` | `string` | — | 语义色名或 CSS 颜色 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'default'` | 控件密度 |
| `indeterminate` | `boolean` | `false` | 半选状态；可使用 `v-model:indeterminate` 受控 |
| `trueValue` | `unknown` | `value` 或 `true` | 模型处于选中态时使用的值 |
| `falseValue` | `unknown` | `false` | 模型处于未选中态时使用的值 |
| `value` | `unknown` | `undefined` | `trueValue` 的简写；在原生表单中也是提交值 |
| `disabled` | `boolean` | 继承 FormField（否则 `false`） | 禁用；显式 `false` 可关闭继承 |
| `error` | `boolean` | 继承 FormField（否则 `false`） | 错误状态；规则失败也会进入错误态 |
| `required` | `boolean` | 继承 FormField（否则 `false`） | 必填 |
| `name` | `string` | — | 原生表单字段名 |
| `id` | `string` | 自动生成 | 覆盖 FormField 分配或自动生成的 `id` |
| `rules` | `FormRule[]` | `[]` | 校验规则；返回 `true`、`false` 或错误字符串 |
| `validateOn` | `string` | 继承 VtForm（否则 `'input'`） | 校验时机，支持 `input`、`blur`、`lazy` |
| `maxErrors` | `number \| string` | `1` | 最多保留的规则错误数 |

### Events

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `value: unknown` | 选中状态改变时发出 `trueValue` 或 `falseValue` |
| `update:indeterminate` | `value: boolean` | 半选状态改变时发出 |
| `update:focused` | `focused: boolean` | 聚焦状态改变时发出 |

### Slots

| 插槽 | 参数 | 说明 |
| --- | --- | --- |
| `label` | `{ label, props: { for } }` | 自定义标签内容；`props` 可绑定到标签元素 |

### 实例方法

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `validate()` | `Promise<string[]>` | 执行规则并返回错误消息 |
| `reset()` | `Promise<void>` | 设为 `falseValue` 并清除校验状态 |
| `resetValidation()` | `Promise<void>` | 重置校验状态 |

### 数据属性与类名

| 部件 | 属性 | 说明 |
| --- | --- | --- |
| 外层 `.vt-checkbox` | `data-density`、`data-color`、`data-disabled`、`data-invalid`、`data-indeterminate` | 密度与状态 |
| `<button data-vt-part="checkbox">` | `data-state` | `checked` / `unchecked` / `indeterminate` |
| `<button data-vt-part="checkbox">` | `data-disabled`、`data-invalid` | 存在即生效 |
| 指示器 `data-vt-part="checkbox-indicator"` | `data-state` | `checked` / `indeterminate` |

默认皮肤类名：`.vt-checkbox`、`.vt-checkbox__root`、`.vt-checkbox__indicator`、`.vt-checkbox__label`。

### 无头组件

**CheckboxRoot**（`@vuetique/core`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `boolean \| 'indeterminate'` | `undefined` | 受控值；不传时为非受控 |
| `defaultValue` | `boolean \| 'indeterminate'` | `false` | 非受控初始值 |
| `disabled` | `boolean` | 继承 FormField（否则 `false`） | 禁用 |
| `invalid` | `boolean` | 继承 FormField | 校验失败 |
| `required` | `boolean` | 继承 FormField（否则 `false`） | 必填 |
| `name` | `string` | — | 表单字段名 |
| `value` | `string` | `'on'` | 选中时提交的值 |
| `id` | `string` | 自动生成（`vt-checkbox-…`） | 覆盖 `id` |
| `asChild` | `boolean` | `false` | 将属性与事件合并到唯一子元素上 |
| `as` | `string` | `'button'` | 渲染的标签名 |

事件：`update:modelValue(value: boolean)`。插槽 `default` 作用域：`{ checked: boolean | 'indeterminate'; state: 'checked' | 'unchecked' | 'indeterminate' }`。

输出属性：`role="checkbox"`、`aria-checked`、`aria-disabled`、`aria-invalid`、`aria-describedby`、`aria-required`、`data-vt-part="checkbox"`、`data-state`、`data-disabled`、`data-invalid`。

**CheckboxIndicator**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `forceMount` | `boolean` | `false` | 始终渲染，由皮肤按 `data-state` 控制显隐 |
| `asChild` | `boolean` | `false` | 将属性合并到唯一子元素上 |
| `as` | `string` | `'span'` | 渲染的标签名 |

插槽 `default` 作用域：`{ state, checked }`。仅在选中、半选或 `forceMount` 时渲染，输出 `data-vt-part="checkbox-indicator"`、`data-state` 与 `aria-hidden="true"`。

> 无头层保持 `boolean | 'indeterminate'` 模型不变；`trueValue` / `falseValue` 与任意模型值的映射在 `VtCheckbox` 层完成。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 怎么接入表单校验？

用 `v-model` 绑定值，并把组件放进 `VtFormField`（或 `VtForm`）里，标签、说明和错误提示会自动关联。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [RadioGroup 单选组](/components/radiogroup)
- [Switch 开关](/components/switch)
- [FormField 表单字段](/components/formfield)
