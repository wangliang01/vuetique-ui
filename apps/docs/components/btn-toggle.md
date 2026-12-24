# BtnToggle 按钮组

按钮组让用户在一排相邻按钮里做单选或多选，常用在筛选、视图切换。

## 何时使用

- **视图或模式切换**：如列表 / 网格、日 / 周 / 月切换。
- **多选筛选条件**：用一组按钮代替多个复选框，节省纵向空间。
- **对齐方式、排序方式**：几项互斥、需要一眼看出当前选中的工具条。

## 安装

```ts
import { VtBtn, VtBtnToggle } from '@vuetique/ui'
```

## 基础用法

<Demo src="btn-toggle/basic" title="图标按钮组">

图标按钮不传 `value` 时，分组会用按钮注册顺序的索引 `0、1、2…` 作为值（与 Vuetify 一致），DemoButtonGroup 就是这种写法。

</Demo>

## 常见场景

### AppCardCode 写法：按钮级 variant / color

<Demo src="btn-toggle/languages" title="代码语言切换器">

AppCardCode 的语言切换器设置 `mandatory` 与 `density="compact"`，并在每个 `VtBtn` 上根据当前语言切换 `variant`（`tonal` / `text`）与 `color`（`primary` / 空串）。空串与 `null` 归一为 `default`，不会回落成主色。

</Demo>

### 多选与上限

<Demo src="btn-toggle/multiple" title="多选与 max">

`multiple` 让 `v-model` 成为数组；`mandatory` 禁止取消最后一项，`max` 限制最多可选数量。再次点击已选项会从数组移除（受 `mandatory` / `max` 约束）。

</Demo>

### 变体、颜色与分隔线

`variant`、`density`、`color` 作用在整组上并作为组内 `VtBtn` 的默认值：

- 选中项使用 `按钮 color ?? 组 color ?? baseColor`；
- 未选中项只使用 `按钮 baseColor ?? 组 baseColor`（通常没有颜色，即中性 `default`）；
- 组内按钮默认 `flat`，不显示 elevated 阴影；
- `divided` 在相邻按钮之间画一条分隔线（Apex 图表页的 Daily / Monthly / Yearly）。

<Demo src="btn-toggle/divided" title="outlined + primary + compact + divided">

演示「outlined + primary + compact + divided」的效果；点击卡片右上角的代码按钮可以展开完整代码。

</Demo>

### 密度

<Demo src="btn-toggle/density" title="三档密度">

`density` 与 Vuetify / 默认主题对齐：容器高度为 66 / 58 / 50px（`default` / `comfortable` / `compact`），组内方形图标按钮为 52 / 44 / 36px，圆角为 8 / 6 / 4px。文字按钮保留自己的最小宽度（本库 68px），宽度不足时由 `min-width` 自然撑开。

</Demo>

## 无障碍

- 根元素渲染 `role="group"`，请通过 `aria-label` / `aria-labelledby` 说明这组按钮控制什么。
- 组内 `VtBtn` 仍是原生 `<button type="button">`，并输出 `aria-pressed`（选中为 `"true"`，未选中为 `"false"`）。
- `disabled`（组级或按钮级）会同时禁用原生按钮并设置 `aria-disabled`，点击不会触发 `update:modelValue`。
- 键盘：`Tab` 在按钮间移动，`Enter` / `Space` 切换当前按钮；焦点环由 `--vt-color-focus-ring` 提供。

## API

### VtBtnToggle

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `unknown` | — | 受控值（`v-model`）。单选为单个值，`multiple` 时为数组；不传为非受控 |
| `defaultValue` | `unknown` | — | 非受控初始值；配合 `multiple` 传数组 |
| `multiple` | `boolean` | `false` | 多选模式 |
| `mandatory` | `boolean \| 'force'` | `false` | `true` 时禁止取消最后一项；`'force'` 时未选中会在挂载后自动选第一项可用项 |
| `max` | `number` | — | 多选模式下最多可选数量 |
| `disabled` | `boolean` | `false` | 整组禁用 |
| `selectedClass` | `string` | — | 选中项附加的类名（与 Vuetify `selectedClass` 一致） |
| `divided` | `boolean` | `false` | 按钮之间显示分隔线 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'default'` | 组密度，同时传给子 `VtBtn` |
| `variant` | `'elevated' \| 'flat' \| 'tonal' \| 'outlined' \| 'text' \| 'plain'` | `'elevated'` | 组内按钮的默认变体 |
| `color` | `string` | — | 选中项默认颜色；未选中项不应用该颜色 |
| `baseColor` | `string` | — | 未选中项（及选中项未单独设置 `color` 时）的默认颜色 |
| `tag` | `string` | `'div'` | 根元素标签 |

### 事件、暴露方法与插槽

| 名称 | 类型 / 作用域 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: unknown) => void` | 选择变化；单选为单值（取消时为 `undefined`），多选为数组 |
| `next()` / `prev()` | 实例方法 | 循环移动选中项，跳过禁用项（与 Vuetify `useGroup` 一致） |
| `select(id, value?)` | 实例方法 | 按分组内部项 id 选中 / 取消 |
| `default` 插槽 | `{ isSelected, next, prev, select, selected }` | 与 Vuetify `VBtnToggle` 的插槽作用域一致；`isSelected(id)` 按内部项 id 判断，`selected` 为当前选中值数组 |

### 组内 VtBtn 的扩展属性

在 `VtBtnToggle` 内，`VtBtn` 额外识别以下属性（独立使用时保持原默认值 `elevated` / `primary` / `default`）：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `unknown` | — | 该项在组里的值；不传用注册索引。会以 `value` 属性输出到元素（对象会 JSON 序列化） |
| `active` | `boolean` | — | 手动指定激活态；不传时由分组选中态决定 |
| `baseColor` | `string` | — | 未选中时的颜色（`Vuetify baseColor`） |
| `flat` | `boolean` | `false` | 去掉阴影；组内默认等效为 `true` |

### 数据属性与类名

| 属性 | 取值 | 说明 |
| --- | --- | --- |
| `data-vt-part="btn-toggle"` | — | 根元素部件标识（无头内核输出） |
| `role="group"` | — | 分组语义 |
| `data-multiple` | 存在即生效 | 多选模式 |
| `data-mandatory` | `""` / `"force"` | 强制选择模式 |
| `data-variant` | 六种变体 | 组默认变体（皮肤输出） |
| `data-density` | 三档密度 | 组密度（皮肤输出） |
| `data-divided` | 存在即生效 | 分隔线（皮肤输出） |
| `data-disabled` / `aria-disabled` | 存在即生效 | 整组禁用 |

组内按钮（`.vt-btn`）输出 `data-active`（选中）、`data-flat`、`aria-pressed`、`value`，以及 `VtBtn` 原有的 `data-variant` / `data-color` / `data-density`。默认皮肤类名：`.vt-btn-group.vt-btn-toggle`。样式只引用 `--vt-*` 语义令牌，不写具体色值。

### 与 Vuetify 的对应关系

| Vuetify | Vuetique UI |
| --- | --- |
| `VBtnToggle` | `VtBtnToggle`（根类 `.vt-btn-group.vt-btn-toggle`） |
| `VBtnGroup` 的 `divided` / `density` / `variant` / `color` / `baseColor` / `tag` | 同名属性；`VBtnGroup` 的 `border` / `rounded` / `elevation` 暂未实现 |
| `useGroup` 的 `modelValue` / `multiple` / `mandatory` / `max` / `disabled` / `selectedClass` | 同名属性与 `v-model`；`mandatory="force"` 语义一致 |
| `VBtn` 的 `value` / `active` / `baseColor` / `flat` | 同名属性；`VBtn` 的 `group:selected` 事件暂未实现 |
| `VBtnToggle` 暴露的 `next` / `prev` / `select` | 同名实例方法 |
| 默认主题`_button.scss` 的 toggle 覆写 | 容器 66 / 58 / 50px、padding 7px、按钮 52 / 44 / 36px、圆角 8 / 6 / 4px、图标 1.5rem、选中叠层 8% |

与上游模板的一处有意差异：模板对所有 toggle 按钮写了 `border-inline-end: none`，会抹掉分隔线；本库保留 Vuetify 的 `border-inline` 规则，使 `divided` 生效。

### 无头组件：BtnToggleRoot + useGroupItem

`@vuetique/core` 同时导出 `BtnToggleRoot`（无头容器）、`BtnToggleKey` 与分组组合式 `useGroup` / `useGroupItem`，第三方组件可以复用同一套分组行为：

```vue
<script setup lang="ts">
import { BtnToggleRoot, BtnToggleKey, useGroupItem } from '@vuetique/core'

const Item = defineComponent({
  props: { value: String },
  setup(props) {
    const item = useGroupItem(props, BtnToggleKey)
    return () => h('button', { 'aria-pressed': item.isSelected.value, onClick: item.toggle }, props.value)
  }
})
</script>
```

`BtnToggleRoot` 输出 `role="group"`、`data-vt-part="btn-toggle"`、`data-multiple`、`data-mandatory`、`data-disabled`，插槽作用域与 `VtBtnToggle` 相同；`useGroupItem` 返回 `{ id, isSelected, isFirst, isLast, disabled, selectedClass, value, select, toggle }`。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Btn 按钮](/components/button)
- [SlideGroup 滑动组](/components/slide-group)
- [设计令牌](/guide/tokens)
