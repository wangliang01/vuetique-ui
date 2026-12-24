# Label / Input / Field 字段辅助件

这组辅助组件让你自己拼字段：VtLabel 负责标签，VtInput 负责校验和提示，VtField 负责外壳。

## 何时使用

- **自定义表单控件**：需要复用组件库的字段样式和校验提示。
- **单独使用标签或提示**：只需要排版标签、显示错误文字时。
- **和 VtTextField 共用样式**：自己组合的字段希望和输入框看起来一致。

## 安装

```ts
import { VtField, VtInput, VtLabel } from '@vuetique/ui'
```

## 基础用法

<Demo src="label-input-field/label" title="文本 / 插槽 / 可点击">

`<label>` + `text` 属性或默认插槽，`for` / `id` / `class` / `style` 等原生属性直接透传。传入 `onClick` 时追加 `.vt-label--clickable`。

</Demo>

## 常见场景

### VtInput 校验与消息层

外层网格：`prepend` + `control`（默认插槽）+ `append` + `details`。`rules` 通过 `VtForm` 统一校验，默认插槽拿到 `{ id, messagesId, isDirty, isDisabled, isReadonly, isPristine, isValid, isValidating, reset, resetValidation, validate }`（都是 ref，模板里用 `slotProps.id.value`）。`model-value` 变化时按 `validate-on` 触发校验；`reset()` 会 `emit('update:modelValue', null)` 同步受控值。

- `hint` 在聚焦（或 `persistent-hint`）时显示；`error-messages` 与校验错误优先；
- `hide-details` 控制详情区：`true` 关闭，`'auto'` 仅在「有消息或 `details` 插槽」时渲染；
- `direction` 为 `horizontal`（默认）/ `vertical`，`density` 为 `default` / `comfortable` / `compact`。

<Demo src="label-input-field/input" title="提示、显式错误、图标与密度">

演示「提示、显式错误、图标与密度」的效果；点击卡片右上角的代码按钮可以展开完整代码。

</Demo>

### VtField 字段外壳

`label` + 控件（默认插槽）+ 前置 / 后置内部图标 + `clearable`，根元素即字段盒，输出 `data-variant` / `data-has-label` 等状态钩子。默认插槽拿到 `{ isActive, isFocused, focus, blur, controlRef, props: { id, class: 'vt-input-field__input', 'aria-describedby' } }`，把 `props` 绑到原生 `input` / `textarea` 即可让 `label` 的 `for` 指向控件；`aria-describedby` 固定为 `${id}-messages`，只有外层 `VtInput` 使用同一个 `id` 且其 details 实际渲染（有消息或 `details` 插槽）时该元素才存在，届时才真正关联到消息（与 Vuetify 一致）。`label` 插槽拿到 `{ ...slotProps, label, props: { for } }`。

<Demo src="label-input-field/field" title="清空、图标与外部状态驱动">

`VtField` 只负责外壳与状态（`active` / `dirty` / `focused` / `error` / `disabled` / `variant` 等），校验与消息由外层 `VtInput` 负责。外层 `VtInput` 请传与 `VtField` 相同的 `id`，并让消息可见（`hint` / `messages` / 校验错误）；若 `hide-details` 让 details 不渲染，`${id}-messages` 节点不存在，`aria-describedby` 不会关联到任何内容。

</Demo>

## API

### VtLabel

| 属性 / 插槽 | 类型 | 说明 |
| --- | --- | --- |
| `text` | `string` | 标签文字；默认插槽优先 |
| `onClick` | `(event: MouseEvent) => void` | 传入即可点击（追加 `.vt-label--clickable`） |
| `default` 插槽 | — | 自定义标签内容 |

### VtInput

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `id` | `string` | 自动生成（`vt-input-…`） | 字段 id；`messagesId = `${id}-messages`` |
| `model-value` | `unknown` | — | 受控值；变化按 `validate-on` 触发校验，`reset()` 时 `emit('update:modelValue', null)` |
| `name` | `string` | — | 注册到 `VtForm` 的校验 id（对齐 Vuetify：`name ?? id`） |
| `rules` | `FormRule[]` | `[]` | 返回 `true` 通过、`false` / 字符串为错误；注册到 `VtForm` |
| `error-messages` | `string \| string[]` | `[]` | 显式错误，优先于 `rules` 结果 |
| `max-errors` | `number \| string` | `1` | 最多显示的错误条数 |
| `validate-on` | `string` | `'input'` | `input` / `blur` / `submit` / `lazy`，可被 `VtForm` 覆盖 |
| `error` | `boolean` | `false` | 强制失败态 |
| `hint` / `persistent-hint` | `string` / `boolean` | — / `false` | 聚焦时显示提示 |
| `messages` | `string \| string[]` | `[]` | 常驻消息 |
| `hide-details` | `boolean \| 'auto'` | `undefined` | 控制详情区 |
| `direction` | `'horizontal' \| 'vertical'` | `'horizontal'` | prepend / append 排布 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `undefined` | 高度 56 / 48 / 40 |
| `prepend-icon` / `append-icon` | `string` | — | 前置 / 后置图标，`$` 前缀取默认图标 |
| `onClick:prepend` / `onClick:append` | `(event) => void` | — | 图标点击回调 |
| `max-width` / `min-width` / `width` | `number \| string` | — | 数字按 px，字符串原样 |

插槽：`default`（作用域见上）、`prepend`、`append`、`details`、`message`。

### VtField

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `id` | `string` | 自动生成（`input-…`） | `label` 的 `for` 与控件 `id` |
| `label` | `string` | — | 标签文字，也可用 `label` 插槽 |
| `variant` | `TextFieldVariant` | `'filled'` | `filled` / `outlined` / `solo` / `underlined` / `plain` |
| `active` / `dirty` | `boolean` | `false` | 任一为真即「激活」，label 浮起 |
| `focused` / `onUpdate:focused` | `boolean` | `undefined` | 受控聚焦（不传时由内部状态驱动）；`focus()` / `blur()` 通过 `update:focused` 通知 |
| `error` / `disabled` | `boolean` | `false` | 错误 / 禁用状态 |
| `clearable` / `clear-icon` / `persistent-clear` | `boolean` / `string` / `boolean` | `false` / `'$clear'` / `false` | 清空按钮 |
| `prepend-inner-icon` / `append-inner-icon` | `string` | — | 内部前后图标 |
| `single-line` | `boolean` | `false` | 不渲染 label |
| `flat` / `bg-color` / `color` | `boolean` / `string` / `string` | `false` / — / — | 去阴影 / 自定义底色 / 语义色（`data-color`）或自定义 CSS 颜色（强调色） |

插槽：`default`、`label`、`prepend-inner`、`append-inner`、`clear`。事件：`onClick:clear`、`onClick:prependInner`、`onClick:appendInner`。

### 数据属性

| 根元素 | 属性 |
| --- | --- |
| `.vt-input` | `data-density`；类名 `vt-input--error` / `--dirty` / `--disabled` / `--readonly` / `--horizontal` / `--vertical` |
| `.vt-input-field` | `data-variant` / `data-color` / `data-active` / `data-dirty` / `data-focused` / `data-error` / `data-disabled` / `data-flat` / `data-single-line` / `data-no-label` / `data-has-label` / `data-has-background` / `data-persistent-clear` / `data-prepended` / `data-appended` |

## 进阶说明

### 与 VtTextField / VtFormField 的分工

| 组件 | 负责 |
| --- | --- |
| `VtTextField` / `VtTextarea` / `VtFileInput` / `VtSelect` … | 完整字段控件（外壳 + 校验 + 消息 + 插槽） |
| `VtInput` + `VtField` | 用原生 / 第三方控件搭自定义字段：`VtInput` 管校验与消息，`VtField` 管外壳 |
| `VtFormField` | 上下式字段（label 在上、控件在下），提供字段上下文给内核控件 |

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 怎么接入表单校验？

用 `v-model` 绑定值，并把组件放进 `VtFormField`（或 `VtForm`）里，标签、说明和错误提示会自动关联。

## 另请参阅

- [TextField 文本输入框](/components/text-field)
- [FormField 表单字段](/components/formfield)
- [Form 表单校验](/components/form)
