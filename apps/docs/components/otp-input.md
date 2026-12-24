# OtpInput 验证码输入

验证码输入框把一串验证码拆成多个格子，输入后自动跳到下一格，也支持整段粘贴。

## 何时使用

- **短信或邮箱验证码**：用户逐格输入数字验证码。
- **二次验证**：登录时需要输入动态验证码。
- **固定长度验证码**：需要分组、遮罩或填满后触发完成事件。

## 安装

```ts
import { VtOtpInput } from '@vuetique/ui'
```

## 基础用法

默认 6 格、只接受数字。`v-model` 绑定的是拼接后的验证码字符串。

<Demo src="otp-input/basic" title="基础用法">

演示「基础用法」的效果；点击卡片右上角的代码按钮可以展开完整代码。

</Demo>

## 常见场景

### 长度与分组分隔符

<Demo src="otp-input/length-divider" title="长度与分组分隔符">

`length` 指定格子数量；`divider` 在除第一格之外的格子之间插入分隔符，用于把验证码分组显示。

</Demo>

### 类型与遮罩

<Demo src="otp-input/masked" title="类型与遮罩">

`type` 决定每格的输入类型：`number`（默认）只接受数字并使用数字键盘；`text` 允许字母。`masked` 让输入内容以圆点呈现，等价于 `type="password"`。

</Demo>

### 完成事件与校验

填满所有格子时触发 `finish`，参数是拼接后的验证码。`rules` 与 `VtTextField` 一致：返回 `true` 表示通过，返回字符串表示错误；`error-messages` 可直接给出错误文案。

<Demo src="otp-input/finish" title="完成事件与规则校验">

放进 `VtFormField` 后，规则错误交给外层字段展示；放进 `VtForm` 后可随表单一起 `validate()` / `reset()`。

</Demo>

## 无障碍与交互

- 每格都有独立的无障碍名称（`label` + 序号，如「验证码 1」），可通过 `label` 属性改写前缀。
- 错误态时每格输入框带 `aria-invalid="true"` 与 `aria-describedby`，指向错误文案（及外层 `VtFormField` 的提示与错误）。
- `validate-on="blur"` 时失焦触发校验；`error-messages` 与 `rules` 错误均会展示。
- 数字类型使用 `inputmode="numeric"`，遮罩时使用 `type="password"`。
- 输入的字符留在当前格；`v-model` 始终是跳过空格子后的拼接字符串。
- 填满后仍可继续修改，修改会再次触发 `finish`。
- 组件不替代原生键盘与输入法行为；粘贴内容在数字类型下含非数字字符时会被整段忽略。

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string \| number \| null` | `undefined` | 受控值；与 `v-model` 配合，值为拼接后的验证码 |
| `length` | `number \| string` | `6` | 格子数量 |
| `type` | `string` | `'number'` | 输入类型；`number` 只接受数字，`text` 允许任意字符 |
| `masked` | `boolean` | `false` | 遮罩显示输入内容 |
| `divider` | `string` | — | 格子之间的分组分隔符 |
| `focusAll` | `boolean` | `false` | 聚焦时所有格子一起高亮 |
| `label` | `string` | `'验证码'` | 每格无障碍名称的前缀，最终为「label + 序号」 |
| `placeholder` | `string` | — | 每格的原生占位文字 |
| `autofocus` | `boolean` | `false` | 首格自动聚焦 |
| `variant` | `'outlined' \| 'underlined' \| 'plain' \| 'solo' \| 'filled'` | `'outlined'` | 格子外观变体 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'default'` | 格子高度密度 |
| `color` | `string` | — | 聚焦强调色；支持语义色名或 CSS 颜色 |
| `loading` | `boolean \| string` | `false` | 展示加载遮罩 |
| `disabled` | `boolean` | 继承 FormField | 禁用所有格子 |
| `error` | `boolean` | 继承 FormField | 强制错误状态 |
| `rules` | `FormRule[]` | `[]` | 校验规则；规则可返回 `true`、`false`、错误字符串或 Promise |
| `errorMessages` | `string \| string[]` | `[]` | 显式错误消息，优先于规则错误 |
| `validateOn` | `string` | 继承 Form | 校验时机，如 `input`、`blur`、`submit`、`lazy` |
| `required` | `boolean` | 继承 FormField | 必填标记 |
| `id` | `string` | 自动生成 | 覆盖 FormField 分配或自动生成的 ID |

### Events

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `value: string` | 输入值变化时触发，值为拼接后的验证码 |
| `update:focused` | `focused: boolean` | 焦点状态变化时触发 |
| `finish` | `value: string` | 填满所有格子时触发；参数为拼接后的验证码 |

### 暴露方法

通过组件 `ref` 可调用 `focus()`、`blur()`、`reset()`、`resetValidation()`、`validate()`；也可读取 `isFocused` 与 `value`。

### 默认皮肤部件

根节点为 `.vt-otp-input`，含 `data-variant`、`data-density`、`data-color`、`data-disabled`、`data-invalid`、`data-focused`、`data-required`、`data-loading`；有分隔符时根节点额外带 `vt-otp-input--divided`。常用部件类名包括 `.vt-otp-input__field`、`.vt-otp-input__input`、`.vt-otp-input__divider`、`.vt-otp-input__hidden`、`.vt-otp-input__details` 与 `.vt-otp-input__loader`。

## 进阶说明

### 原生表单

`name` 等原生属性会落到内部隐藏域（`<input type="hidden">`），验证码以完整字符串参与表单提交；每格输入框使用 `autocomplete="one-time-code"`，便于系统自动填充短信验证码——系统把整段验证码填入某一格时，组件会自动把它铺开到后续格子。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 怎么接入表单校验？

用 `v-model` 绑定值，并把组件放进 `VtFormField`（或 `VtForm`）里，标签、说明和错误提示会自动关联。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [TextField 文本输入框](/components/text-field)
- [FormField 表单字段](/components/formfield)
- [Form 表单校验](/components/form)
- [Textarea 多行文本框](/components/textarea)
