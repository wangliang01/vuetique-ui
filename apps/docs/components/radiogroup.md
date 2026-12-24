# Radio 单选框

用于在一组互斥选项中选择一个值。

## 基础示例

<Demo src="radiogroup/basic" title="Basic">

基础单选框组。

</Demo>

<Demo src="radiogroup/colors" title="Colors">

自定义单选框颜色。

</Demo>

<Demo src="radiogroup/inline" title="Inline">

横向排列选项。

</Demo>

<Demo src="radiogroup/density" title="Density">

调整单选框密度。

</Demo>

<Demo src="radiogroup/label-slot" title="Label Slot">

通过插槽自定义标签内容。

</Demo>

<Demo src="radiogroup/icon" title="Icon">

自定义选中图标。

</Demo>

<Demo src="radiogroup/validation" title="Validation">

表单校验与错误提示。

</Demo>

## 无障碍

- 容器：`role="radiogroup"`、`aria-orientation`、`aria-disabled`、`aria-required`、`aria-invalid`；在 `VtFormField` 内时 `aria-labelledby` 自动指向标签。
- 选项：`<button type="button" role="radio">`、`aria-checked`、`aria-disabled` 与 roving `tabindex`。
- 请始终提供可访问名称：在 `VtRadioGroup` 上传入 `aria-label`（转发到容器），或放入 `VtFormField`。
- 方向键移动时焦点与选中值同步更新。

### 键盘交互

| 按键 | 行为 |
| --- | --- |
| `Tab` | 停留在当前选中项；没有可用的选中项时停留在第一个可用项；其余项 `tabindex="-1"` |
| `ArrowDown` / `ArrowUp`（`vertical`） | 移动到下一项 / 上一项并选中，跳过禁用项 |
| `ArrowRight` / `ArrowLeft`（`horizontal`） | 同上，横向排列使用左右方向键 |
| `Space` / `Enter` | 选中当前聚焦项 |
| 另一组方向键 | 不响应 |

`loop` 默认为 `true`，到达首尾时循环；设为 `false` 时在边界停止。整组禁用时点击与方向键均无效。

## API

### VtRadioGroup

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string` | `undefined` | 受控值（`v-model`）；不传时为非受控 |
| `defaultValue` | `string` | `''` | 非受控初始值；空字符串表示未选 |
| `options` | `RadioOption[]` | — | 选项列表；传入默认插槽时忽略 |
| `label` | `string` | — | 组标签（渲染可见文案，并用于 `aria-labelledby`） |
| `color` | `string` | — | 语义色名（primary/secondary/...）或自定义 CSS 颜色 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'default'` | 密度 |
| `inline` | `boolean` | `false` | 横向平铺（`data-inline`）；不改变方向键轴 |
| `direction` | `'horizontal' \| 'vertical'` | `'vertical'` | 方向键与 `aria-orientation` 控制 |
| `disabled` | `boolean` | 继承 FormField（否则 `false`） | 整组禁用；显式传 `false` 可关闭继承 |
| `required` | `boolean` | 继承 FormField（否则 `false`） | 必填；显式传 `false` 可关闭继承 |
| `error` | `boolean` | 继承 FormField / 规则结果 | 校验失败；显式传 `false` 可关闭继承 |
| `rules` | `FormRule[]` | `[]` | 自定义校验规则：返回 `true` 通过，返回字符串为错误文案 |
| `validateOn` | `string` | 继承 Form（否则 `input`） | `input` / `blur` / `lazy` |
| `maxErrors` | `number \| string` | `1` | 最多显示/汇总的错误条数 |
| `name` | `string` | — | 表单字段名；传入后渲染隐藏 input |
| `loop` | `boolean` | `true` | 方向键到达首尾时是否循环 |
| `id` | `string` | 自动生成 | 覆盖 FormField 分配的 `id` |

| 类型 | 定义 |
| --- | --- |
| `RadioOption` | `{ label: string; value: string; disabled?: boolean }` |

### VtRadio

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string` | —（必填） | 选中时提交的值 |
| `label` | `string` | — | 选项文案；与 `#label` 二选一 |
| `color` | `string` | — | 语义色名或自定义 CSS 颜色；不传则继承组色 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | — | 选项密度；不传则继承组默认样式 |
| `disabled` | `boolean` | `false` | 禁用该项 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 默认插槽：自定义选项内容（如图标、说明文字等；当不使用 `label`/`#label` 时渲染） |
| `#label` | 选项标签插槽（当存在 `label` 或 `#label` 时，默认插槽会被忽略） |

### Events

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `value: string` | 选中项变化时触发 |

### 数据属性与类名

| 部件 | 属性 | 说明 |
| --- | --- | --- |
| 容器 `.vt-radio-group` | `data-density`、`data-color`、`data-inline`、`data-direction`、`data-disabled`、`data-invalid` | 尺寸与状态 |
| 选项 `.vt-radio` | `data-state` | `checked` / `unchecked` |
| 选项 `.vt-radio` | `data-disabled` | 存在即生效 |
| 指示器 `.vt-radio__indicator` | `data-state` | `checked` / `unchecked` |

默认皮肤类名：`.vt-radio-group`、`.vt-radio-group__label`、`.vt-radio-group__control`、`.vt-radio`、`.vt-radio__indicator`、`.vt-radio__label`。

### 无头组件

**RadioGroupRoot**（`@vuetique/core`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string` | `undefined` | 受控值；不传时为非受控 |
| `defaultValue` | `string` | `''` | 非受控初始值 |
| `disabled` | `boolean` | 继承 FormField（否则 `false`） | 整组禁用 |
| `required` | `boolean` | 继承 FormField（否则 `false`） | 必填 |
| `invalid` | `boolean` | 继承 FormField | 校验失败 |
| `name` | `string` | — | 表单字段名 |
| `orientation` | `'horizontal' \| 'vertical'` | `'vertical'` | 排列方向 |
| `loop` | `boolean` | `true` | 是否循环 |
| `id` | `string` | — | 容器 `id` |
| `asChild` | `boolean` | `false` | 将属性合并到唯一子元素上 |
| `as` | `string` | `'div'` | 渲染的标签名 |

事件：`update:modelValue(value: string)`。插槽 `default` 作用域：`{ value: string; disabled: boolean }`。

输出属性：`role="radiogroup"`、`aria-orientation`、`aria-disabled`、`aria-required`、`aria-invalid`、`aria-labelledby`、`aria-describedby`、`data-vt-part="radio-group"`、`data-orientation`、`data-disabled`、`data-invalid`。当 `name` 存在、非 `asChild` 且 `value` 非空时，额外渲染 `<input type="hidden">`。

**RadioGroupItem**（`@vuetique/core`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string` | —（必填） | 选中时提交的值 |
| `disabled` | `boolean` | `false` | 禁用该项 |
| `asChild` | `boolean` | `false` | 将属性合并到唯一子元素上 |
| `as` | `string` | `'button'` | 渲染的标签名 |

插槽 `default` 作用域：`{ checked: boolean; disabled: boolean }`。输出属性：`role="radio"`、`aria-checked`、`aria-disabled`、`data-vt-part="radio"`、`data-state`、`data-disabled`、`tabindex`。

**RadioGroupIndicator**（`@vuetique/core`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `forceMount` | `boolean` | `false` | 始终渲染，由皮肤按 `data-state` 控制显隐 |
| `asChild` | `boolean` | `false` | 将属性合并到唯一子元素上 |
| `as` | `string` | `'span'` | 渲染的标签名 |

插槽 `default` 作用域：`{ checked: boolean }`。仅在选中或 `forceMount` 时渲染，输出 `data-vt-part="radio-indicator"`、`data-state` 与 `aria-hidden="true"`。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 怎么接入表单校验？

用 `v-model` 绑定值，并把组件放进 `VtFormField`（或 `VtForm`）里，标签、说明和错误提示会自动关联。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Checkbox 复选框](/components/checkbox)
- [Select 选择器](/components/select)
- [FormField 表单字段](/components/formfield)
