# Switch 开关

用于在开与关两种状态之间切换。

## 基础示例

<Demo src="switch/basic" title="Basic">

基础开关。

</Demo>

<Demo src="switch/inset" title="Inset">

内嵌滑块样式。

</Demo>

<Demo src="switch/colors" title="Colors">

自定义开关颜色。

</Demo>

<Demo src="switch/model-as-array" title="Model as array">

使用数组绑定多个开关值。

</Demo>

<Demo src="switch/label-slot" title="Label slot">

通过插槽自定义标签。

</Demo>

<Demo src="switch/true-and-false-value" title="True and False Value">

自定义开/关状态对应的值。

</Demo>

<Demo src="switch/states" title="States">

展示禁用等不同状态。

</Demo>

## 无障碍

- 根元素为 `<button type="button" role="switch">`，通过 `aria-checked` 表达开启 / 关闭状态。
- 可访问名称：
  - 传入 `label` 时，会作为根按钮的可访问名称（通过 `aria-labelledby`）。
  - 或者传入 `aria-label` / `aria-labelledby` 自定义。
- 禁用时输出原生 `disabled` 与 `aria-disabled="true"`。
- 焦点样式由默认皮肤通过 `:focus-visible` 与 `--vt-color-focus-ring` 提供。

### 键盘交互

| 按键 | 行为 |
| --- | --- |
| `Space` | 切换状态（阻止页面滚动） |
| `Enter` | 切换状态（阻止默认行为） |
| `Tab` | 聚焦 / 离开 |

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `unknown` | `undefined` | 受控值（`v-model`）；不传则为非受控 |
| `label` | `string` | — | 可访问名称（同时会渲染可见文本） |
| `color` | `string` | — | 语义色名或 CSS 颜色 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'default'` | 密度 |
| `inset` | `boolean` | `false` | inset 模式（缩放滑块并去阴影） |
| `trueValue` | `unknown` | `value` 或 `true` | 选中态对应的模型值 |
| `falseValue` | `unknown` | `false` | 未选中态对应的模型值 |
| `value` | `unknown` | `undefined` | `trueValue` 简写；同时也是原生表单提交值的来源 |
| `disabled` | `boolean` | `false` | 禁用 |
| `name` | `string` | — | 表单字段名；传入后渲染隐藏 checkbox |
| `required` | `boolean` | `false` | 透传为隐藏 checkbox 的 `required` |

原生事件与 `aria-*` 等属性通过 attrs 透传到根按钮。

### Events

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `value: unknown` | 状态变化时触发，回传 `trueValue` 或 `falseValue` |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `thumb` | 滑块内部的自定义内容；作用域：`{ checked: boolean; disabled: boolean }` |

### 数据属性与类名

| 部件 | 属性 | 说明 |
| --- | --- | --- |
| 根按钮 `.vt-switch` | `data-density`、`data-color`、`data-inset` | 外观主题 |
| 根按钮 `data-vt-part="switch-root"` | `data-state` | `checked` / `unchecked` |
| 根按钮 `data-vt-part="switch-root"` | `data-disabled` | 存在即生效 |
| 滑块 `.vt-switch__thumb` | `data-vt-part="switch-thumb"`、`data-state`、`data-disabled` | 与根按钮同步的状态 |

默认皮肤类名：`.vt-switch`、`.vt-switch__thumb`、`.vt-switch__label`。

### 无头组件

**SwitchRoot**（`@vuetique/core`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | `undefined` | 受控值；不传时为非受控 |
| `defaultValue` | `boolean` | `false` | 非受控初始值 |
| `disabled` | `boolean` | `false` | 禁用 |
| `name` | `string` | — | 表单字段名；传入后渲染隐藏 checkbox |
| `value` | `string` | `'on'` | 开启时提交的值 |
| `required` | `boolean` | `false` | 透传为隐藏 checkbox 的 `required` |
| `asChild` | `boolean` | `false` | 将属性与事件合并到唯一子元素上 |
| `as` | `string` | `'button'` | 渲染的标签名 |

事件：`update:modelValue(value: boolean)`。插槽 `default` 作用域：`{ checked: boolean; disabled: boolean }`。

输出属性：`role="switch"`、`aria-checked`、`aria-disabled`、`data-vt-part="switch-root"`、`data-state`、`data-disabled`。

**SwitchThumb**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | 将属性合并到唯一子元素上 |
| `as` | `string` | `'span'` | 渲染的标签名 |

插槽 `default` 无作用域。输出属性：`data-vt-part="switch-thumb"`、`data-state`、`data-disabled`，与根按钮的 `checked` / `disabled` 状态同步。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Checkbox 复选框](/components/checkbox)
- [RadioGroup 单选组](/components/radiogroup)
- [设计令牌](/guide/tokens)
