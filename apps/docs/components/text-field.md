# Textfield 文本输入框

用于接收单行文本输入，支持图标、计数、校验与清除等能力。

## 基础示例

<Demo src="text-field/basic" title="Basic">

基础文本输入框。

</Demo>

<Demo src="text-field/density" title="Density">

通过 `density` 调整输入框的高度与间距。

</Demo>

<Demo src="text-field/variant" title="Variant">

切换 `outlined`、`filled`、`underlined` 等输入框变体。

</Demo>

<Demo src="text-field/state" title="State">

展示默认、禁用、只读等不同状态。

</Demo>

<Demo src="text-field/counter" title="Counter">

显示输入字符计数。

</Demo>

<Demo src="text-field/clearable" title="Clearable">

添加清除按钮，一键清空输入内容。

</Demo>

<Demo src="text-field/custom-colors" title="Custom Colors">

自定义输入框的主题色。

</Demo>

<Demo src="text-field/icons" title="Icons">

在输入框前后添加图标。

</Demo>

<Demo src="text-field/prefixes-and-suffixes" title="Prefixes and suffixes">

添加前缀与后缀文本或内容。

</Demo>

<Demo src="text-field/single-line" title="Single line">

单行输入框样式。

</Demo>

<Demo src="text-field/validation" title="Validation">

输入校验与错误提示示例。

</Demo>

<Demo src="text-field/icon-events" title="Icon events">

监听输入框图标点击事件。

</Demo>

<Demo src="text-field/label-slot" title="Label Slot">

通过插槽自定义标签内容。

</Demo>

<Demo src="text-field/password-input" title="Password input">

密码输入框，支持显示/隐藏切换。

</Demo>

<Demo src="text-field/icon-slots" title="Icon slots">

通过插槽自定义前后图标。

</Demo>

## 无障碍与交互

- 应通过 `label`、`VtFormField`，或 `aria-label` / `aria-labelledby` 提供可访问名称。
- `required`、`disabled`、`readonly` 映射到内部原生输入框；错误状态通过 `aria-invalid` 表达。
- `aria-describedby` 会关联控件自身的消息区、FormField 描述/错误区，以及调用方传入的描述 ID。
- 聚焦输入框周围的控件区域会把焦点交给输入框；前后图标插槽中的自定义交互仍由插槽内容负责。
- 原生 `type`、`name`、`autocomplete`、`inputmode` 等属性会透传到内部 `<input>`。

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string \| null` | `undefined` | 受控值；与 `v-model` 配合。清空时写入 `null` |
| `defaultValue` | `string \| null` | `null` | 非受控初始值 |
| `label` | `string` | — | 输入框标签；也可使用 `label` 插槽 |
| `variant` | `'outlined' \| 'underlined' \| 'plain' \| 'solo' \| 'filled'` | `'filled'` | 外观变体 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'default'` | 控件密度 |
| `color` | `string` | — | 聚焦强调色；支持语义色名或 CSS 颜色 |
| `placeholder` | `string` | — | 原生占位文字；字段激活时显示。`persistentPlaceholder` 可强制显示 |
| `clearable` | `boolean` | `false` | 显示清空按钮 |
| `clearIcon` | `string` | `'$clear'` | 清空按钮图标 |
| `persistentClear` | `boolean` | `false` | 强制显示清空操作区域 |
| `rules` | `FormRule[]` | `[]` | 校验规则；规则可返回 `true`、`false`、错误字符串或 Promise |
| `hint` | `string` | — | 辅助提示；聚焦或启用 `persistentHint` 时显示 |
| `persistentHint` | `boolean` | `false` | 常驻显示 `hint` |
| `messages` | `string \| string[]` | `[]` | 通过校验时显示的常驻消息 |
| `errorMessages` | `string \| string[]` | `[]` | 显式错误消息，优先于提示和普通消息 |
| `error` | `boolean` | 继承 FormField | 强制错误状态；显式 `false` 可关闭继承 |
| `hideDetails` | `boolean \| 'auto'` | 自动 | 隐藏底部消息区；`'auto'` 仅在有消息、详情插槽或计数器时显示 |
| `maxErrors` | `number \| string` | `1` | 最多显示的规则错误数量 |
| `validateOn` | `string` | 继承 Form | 校验时机，如 `input`、`blur`、`submit`、`lazy` |
| `active` | `boolean` | `false` | 强制激活字段外观 |
| `dirty` | `boolean` | `false` | 强制 dirty 状态（例如显示清空操作） |
| `prependIcon` / `appendIcon` | `string` | — | 输入框外侧的前置 / 后置图标 |
| `prependInnerIcon` / `appendInnerIcon` | `string` | — | 输入框内部的前置 / 后置图标 |
| `counter` | `boolean \| number \| string` | — | 启用字符计数；数值或字符串也可作为计数上限 |
| `counterValue` | `number \| (value) => number \| string` | 字符数 | 自定义显示的计数值 |
| `persistentCounter` | `boolean` | `false` | 常驻显示计数器 |
| `maxlength` | `number \| string` | — | 原生最大长度，并优先作为计数器上限 |
| `readonly` / `disabled` / `required` | `boolean` | — | 原生输入状态；未传时相关属性可继承 FormField |
| `id` | `string` | 自动生成 | 覆盖 FormField 分配或自动生成的输入框 ID |
| `type` | `string` | `'text'` | 原生输入类型 |
| `autofocus` | `boolean` | `false` | 原生自动聚焦 |
| `persistentPlaceholder` | `boolean` | `false` | 未聚焦且为空时仍显示 placeholder |

其余原生输入属性（如 `name`、`autocomplete`、`inputmode`、`aria-*`）会透传到内部 `<input>`。

### Events

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `value: string \| null` | 输入值变化时触发；清空时为 `null` |
| `update:focused` | `focused: boolean` | 焦点状态变化时触发 |
| `click:control` | `event: MouseEvent` | 点击控件区域时触发 |
| `mousedown:control` | `event: MouseEvent` | 控件区域收到 mousedown 时触发 |

图标操作回调可用 Vue 监听器 `@click:prepend`、`@click:append`、`@click:prepend-inner`、`@click:append-inner` 和 `@click:clear`。图标回调参数为点击事件。

### Slots

| 插槽 | 作用域 | 说明 |
| --- | --- | --- |
| `default` | `{ props, focus, blur, isActive, isFocused }` | 自定义输入控件；`props` 含输入框 ID、class 和描述 ID |
| `label` | `{ label, props, focus, blur, isActive, isFocused }` | 自定义标签内容 |
| `prepend` / `append` | 字段状态与校验方法 | 输入框外侧的前置 / 后置内容 |
| `prepend-inner` / `append-inner` | `{ focus, blur, isActive, isFocused }` | 输入框内部的前置 / 后置内容 |
| `clear` | `{ props, focus, blur, isActive, isFocused }` | 自定义清空操作；`props` 包含点击与键盘处理器 |
| `counter` | `{ counter, max, value }` | 自定义计数器内容 |
| `message` | `{ message }` | 自定义单条消息内容 |
| `details` | 字段状态与校验方法 | 在底部详情区追加内容 |

### 暴露方法

通过组件 `ref` 可调用 `focus()`、`blur()`、`reset()`、`resetValidation()`、`validate()`；也可读取 `isValid`、`errorMessages` 与 `inputRef`。

### 默认皮肤部件

根节点为 `.vt-text-field`，含 `data-variant`、`data-density`、`data-color`、`data-disabled`、`data-readonly`、`data-invalid`、`data-focused`、`data-active`、`data-dirty`。常用部件类名包括 `.vt-text-field__input`、`__prepend`、`__prepend-inner`、`__append-inner`、`__append`、`__messages` 与 `__counter`。

## 进阶说明

### 原生表单

`name` 等原生属性会落到内部 `<input>`，可用于 `FormData` 与浏览器表单提交。组件不会替代原生键盘、光标或输入法行为。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 怎么接入表单校验？

用 `v-model` 绑定值，并把组件放进 `VtFormField`（或 `VtForm`）里，标签、说明和错误提示会自动关联。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [FormField 表单字段](/components/formfield)
- [Form 表单校验](/components/form)
- [Textarea 多行文本框](/components/textarea)
- [Select 选择器](/components/select)
- [Checkbox 复选框](/components/checkbox)
