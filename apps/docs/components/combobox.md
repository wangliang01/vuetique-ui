# Combobox 组合框

结合输入框与下拉选择，允许用户输入或选择选项。

## 基础示例

<Demo src="combobox/basic" title="Basic">

基础组合框。

</Demo>

<Demo src="combobox/density" title="Density">

调整组合框密度。

</Demo>

<Demo src="combobox/variant" title="Variant">

切换组合框外观变体。

</Demo>

<Demo src="combobox/multiple" title="Multiple">

支持多选。

</Demo>

<Demo src="combobox/no-data-with-chips" title="No data with chips">

无匹配数据时结合标签展示已选项。

</Demo>

<Demo src="combobox/clearable" title="Clearable">

支持一键清空。

</Demo>

## 无障碍与键盘

- 触发器为 `role="combobox"` 的输入框
- 浮层为 `role="listbox"`
- 选项为 `role="option"`
- DOM 焦点始终停留在输入框，高亮项通过 `aria-activedescendant` 暴露
- 点击选项不会让输入框失焦，搜索词不会被清掉（与 Vuetify 一致）

| 按键 | 行为 |
| --- | --- |
| `ArrowDown` / `ArrowUp` | 打开菜单或移动高亮（会跳过 disabled 项） |
| `Home` / `End` | 菜单打开时跳到第一个 / 最后一个可用项 |
| `Enter` | 菜单打开时选中高亮项；没有高亮项时用输入文本创建新值 |
| `Escape` | 关闭菜单 |
| `Tab` | 关闭菜单并让焦点按正常顺序移出 |

## API

### VtCombobox 属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `unknown` / `unknown[]` | `undefined` | 受控选中值（`multiple` 时为数组） |
| `defaultValue` | `unknown` / `unknown[]` | `null` / `[]` | 非受控初始值 |
| `search` | `string` | `undefined` | 受控搜索词（`v-model:search`）；受控时组件不会在聚焦 / 选中 / 失焦时改写它，外部赋值会参与过滤 |
| `items` | `unknown[]` | `[]` | 选项数据 |
| `itemTitle` | `string \| string[] \| ((item: unknown) => unknown)` | `'title'` | 选项标题字段（支持 `'a.b'` 路径与函数） |
| `itemValue` | `string \| string[] \| ((item: unknown) => unknown)` | `'value'` | 选项值字段 |
| `multiple` | `boolean` | `false` | 启用多选 |
| `chips` | `boolean` | `false` | 用 chips 展示当前选择 |
| `closableChips` | `boolean` | 跟随 `chips` | chip 是否可关闭 |
| `clearable` | `boolean` | `false` | 显示清空按钮 |
| `delimiters` | `string[]` | `[]` | 输入分隔符；多选模式下按分隔符分段创建新值 |

### 透传属性

以下属性与 [VtAutocomplete](/components/autocomplete) 完全一致，按原样透传：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | `undefined` | 下拉展开状态（`v-model:open`） |
| `defaultOpen` | `boolean` | `false` | 非受控模式的初始展开状态 |
| `placeholder` | `string` | `'请选择'` | 未传时的占位文案 |
| `noFilter` | `boolean` | `false` | 关闭过滤，始终展示全部选项 |
| `customFilter` | `CustomFilter`（`(value: unknown, query: string, item: AutocompleteItemData) => boolean`，自 `@vuetique/ui` 导出） | `undefined` | 自定义过滤：返回 `true` 表示命中；第三个参数 `item.raw` 可访问原始选项字段 |
| `noDataText` | `string` | `'无匹配项'` | 无匹配项时的文案 |
| `menuProps` | `Record<string, unknown>` | `{}` | 下拉浮层参数（`location` / `offset` / `maxHeight` / `width` …） |
| `disabled` | `boolean` | `false` | 禁用 |
| `readonly` | `boolean` | `false` | 只读 |
| `name` | `string` | `undefined` | 表单字段名，提交时随原生表单一起提交 |
| `required` | `boolean` | `false` | 必填 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸 |
| `rules` | `FormRule[]` | `[]` | 校验规则 |
| `validateOn` | `string` | `'input'` | 校验时机（`'input'` / `'blur'` / `'lazy'`） |
| `error` | `boolean` | `false` | 强制错误态 |

### 插槽

| 插槽 | 作用域 | 说明 |
| --- | --- | --- |
| `menu` | `{ items, search, selected, select, close }` | 替换默认选项列表；`items` 为过滤后的选项。要保留内核键盘与选中状态，请在插槽中使用 `@vuetique/core` 的 `SelectItem`，并把 `:value="item.key"` 作为 value。 |

### 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `unknown` / `unknown[]` | 选中值变化 |
| `update:search` | `string` | 搜索词变化 |
| `update:open` | `boolean` | 菜单状态变化 |
| `blur` | `FocusEvent` | 输入框失焦 |

## 进阶说明

### 创建新值的语义

`VtCombobox` 常开 free-solo（`VtAutocomplete` 需要显式开启 `free-solo`）：

- 用户在输入框输入文本
- 菜单打开且用户按下 `Enter`
- 若当前没有可匹配的高亮项，会把输入文本作为新值提交（单选为字符串，多选追加到数组）
- 新值的标题与值都等于输入文本，因此可以立刻在输入框里继续编辑

三条补充规则：

- **已有项优先**：文本与已有选项的标题（大小写不敏感）或值相同时，复用该选项的 `value`，不会创建出第二个同名值。
- **不重复堆叠**：同一个新值不会被创建两次；多选里重复回车同一个文本，`v-model` 里也只有一条。
- **多选选中后清空输入**：对应 Vuetify `VCombobox` 的 `clearOnSelect` 默认为 `true`；关闭 chip 只是移除选中项，不会清空正在输入的内容。

### 分隔符（delimiters）

多选模式下，输入里出现分隔符时会按分隔符拆段：

- **分隔符之前的片段立即创建成新值**，输入框里只剩最后一段（可能还在输入中，不会被提前提交）
- 最后一段在按下 `Enter` 或离开输入框时提交
- 空字符串分隔符会被忽略（否则每个字符都会被拆成新值）

例如输入 `Vue, React`：`Vue` 会立即成为新值，`React` 保留在输入框里，回车后成为第二个新值。一次性粘贴整串时同样按分段逐个创建。

### 与 Vuetify VCombobox 的差异

- 单选模式输入不会实时写回 `model`，`model` 只在「选中 / 创建」时变化（Vuetify 单选模式会把输入文本实时写进模型）。
- `Enter` 命中已有选项时优先选中已有项（Vuetify 会按文本新建），避免产生重复值。
- `delimiters` 只提交分隔符之前的片段，最后一段保留在输入框（Vuetify 一次提交全部片段）。
- 其余行为（过滤、多选、chips、清空、菜单插槽、表单校验）与 [VtAutocomplete](/components/autocomplete) 一致。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 怎么接入表单校验？

用 `v-model` 绑定值，并把组件放进 `VtFormField`（或 `VtForm`）里，标签、说明和错误提示会自动关联。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Autocomplete](/components/autocomplete)：同一套输入式外壳，但 free-solo 需要显式开启
- [FormField](/components/formfield)：label、description 与错误信息
- [Form](/components/form)：`validate()` 与 `rules`
- [ConfigProvider](/components/config-provider)：可通过 `locale.noDataText` 自定义无匹配文案
- [Select](/components/select)：同一份菜单内核、不同触发器（选择器 vs 可输入组合框）
