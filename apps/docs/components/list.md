# List 列表

用于展示一组文本、用户信息或可操作项。

## 基础示例

<Demo src="list/basic" title="Basic">

基础列表，展示多行文本项。

</Demo>

<Demo src="list/rounded" title="Rounded">

为列表容器添加圆角。

</Demo>

<Demo src="list/density" title="Density">

通过 `density` 调整列表项高度与间距。

</Demo>

<Demo src="list/nav" title="Nav">

导航列表，支持路由链接与选中态。

</Demo>

<Demo src="list/action-and-item-group" title="Action and item group">

列表项操作与分组示例。

</Demo>

<Demo src="list/sub-group" title="Sub Group">

支持在列表内嵌套子分组。

</Demo>

<Demo src="list/two-lines-and-subheader" title="Two lines and subheader">

双行列表项与分组小标题。

</Demo>

<Demo src="list/three-line" title="Three Line">

三行列表项，适合标题、副标题与描述。

</Demo>

<Demo src="list/user-list" title="User List">

带头像的用户列表。

</Demo>

<Demo src="list/progress-list" title="Progress List">

列表项中结合进度条展示状态。

</Demo>

<Demo src="list/shaped" title="Shaped">

使用 `shaped` 样式改变列表边缘形状。

</Demo>

## 无障碍

- 列表使用 `role="list"`，列表项使用 `role="listitem"`；分组容器为 `role="presentation"`，不会打断列表语义。请给 `VtList` 传 `aria-label` 或配一个可见标题来说明列表用途。
- 容器承担 roving focus：项本身 `tabindex="-2"`，只由方向键进入，避免 Tab 键在长列表里逐项停留。
- 分组页头带 `aria-expanded` 与 `aria-controls`，Enter / Space 与鼠标点击等价；收起的分组内容在 DOM 中仍存在但 `display: none`，不会被读屏或键盘访问。
- 禁用项输出 `aria-disabled="true"`，不参与点击与方向键导航。
- 项内部的操作控件（按钮、开关、复选框）应放进 `VtListItemAction`，宿主不会把它们的点击当成整行选中。

## API

### VtList

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'compact'` | 行高密度（默认主题默认 compact） |
| `lines` | `'one' \| 'two' \| 'three' \| false` | `'one'` | 列表项行数与最小高度 |
| `nav` | `boolean` | `false` | 导航菜单样式（收窄内边距、圆角、间距） |
| `color` | `string` | `'primary'` | 激活色（语义色名） |
| `disabled` | `boolean` | `false` | 禁用整张列表 |
| `selected` | `unknown[]` | — | 受控选中项（`v-model:selected`） |
| `defaultSelected` | `unknown[]` | `[]` | 非受控初始选中项 |
| `mandatory` | `boolean` | `false` | 不能取消唯一选中项 |
| `opened` | `unknown[]` | — | 受控展开分组（`v-model:opened`） |
| `defaultOpened` | `unknown[]` | `[]` | 非受控初始展开分组 |
| `expandIcon` | `string` | `'tabler-chevron-down'` | 分组展开图标 |
| `collapseIcon` | `string` | `'tabler-chevron-up'` | 分组收起图标 |
| `tag` | `string` | `'div'` | 根元素标签名（导航列表可用 `nav`） |
| `role` | `string` | `'list'` | 根元素角色 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:selected` | `unknown[]` | 选中项变化（`v-model:selected`） |
| `update:opened` | `unknown[]` | 展开分组变化（`v-model:opened`） |

默认插槽放 `VtListItem`、`VtListGroup`、`VtListSubheader`。

### VtListItem

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `unknown` | — | 选项值；有值时项可点击并参与选中 |
| `active` | `boolean` | — | 强制激活 / 强制不激活；不传时自动推导 |
| `disabled` | `boolean` | `false` | 禁用项：不响应点击、不进入焦点序列 |
| `link` | `boolean` | — | 强制可点击（true）或不可点击（false） |
| `href` | `string` | — | 普通链接，渲染 `<a>` |
| `to` | `string \| object` | — | vue-router 目标（存在 RouterLink 时客户端导航） |
| `title` | `string \| number` | — | 标题 |
| `subtitle` | `string \| number` | — | 副标题 |
| `prependIcon` | `string` | — | 前置 Iconify 图标 |
| `appendIcon` | `string` | — | 后置 Iconify 图标 |
| `nav` / `density` / `lines` / `color` | 同 VtList | 继承 | 项级覆盖列表配置 |
| `as` | `string` | — | 渲染标签；链接时强制 `a` |
| `role` | `string` | `'listitem'` | 列表项角色 |

| 插槽 | 说明 |
| --- | --- |
| `default` | content 区、标题与副标题之后的附加内容 |
| `prepend` | 前置栏（图标、头像、复选框等），自动补 spacer 对齐 |
| `append` | 后置栏（操作、徽标、展开图标等），自动补 spacer 对齐 |
| `title` | 覆盖标题内容 |
| `subtitle` | 覆盖副标题内容 |

### VtListItemTitle / VtListItemSubtitle

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tag` | `string` | `'div'` | 渲染标签 |

用于自定义列表项结构（不经过 `VtListItem` 的 title / subtitle props），默认插槽为文字内容。

### VtListItemAction

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `start` | `boolean` | `false` | 标记为前置操作区 |
| `end` | `boolean` | `false` | 标记为后置操作区 |
| `tag` | `string` | `'div'` | 渲染标签 |

### VtListSubheader

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string \| number` | — | 标题文字；也可用默认插槽 |
| `inset` | `boolean` | `false` | 与列表项文字对齐（左侧 56px） |
| `sticky` | `boolean` | `false` | 滚动时吸顶 |
| `color` | `string` | — | 语义色名（如 `primary`） |
| `tag` | `string` | `'div'` | 渲染标签 |

### VtListGroup

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `unknown` | 内部 id | 分组标识，与 `v-model:opened` 数组对应 |
| `title` | `string \| number` | — | 页头标题 |
| `expandIcon` | `string` | 继承 VtList | 展开图标 |
| `collapseIcon` | `string` | 继承 VtList | 收起图标 |
| `fluid` | `boolean` | `false` | 子项不递增缩进 |
| `subgroup` | `boolean` | `false` | 子分组：展开图标放左侧 |
| `tag` | `string` | `'div'` | 渲染标签 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 分组内容（列表项或嵌套分组） |
| `activator` | 自定义页头，拿到 `{ props, isOpen, toggleIcon, title }`；把 `props` 绑到 `VtListItem` 即可 |

### 数据属性与类名

| 部件 | 类名 | 数据属性与状态 |
| --- | --- | --- |
| 列表根 | `.vt-list` | `data-vt-part="list"`、`data-density`、`data-lines`、`data-color`、`data-nav`、`data-disabled`、`data-has-prepend` |
| 列表项 | `.vt-list-item` | `data-vt-part="list-item"`、`data-density`、`data-lines`、`data-color`、`data-active`、`data-selected`、`data-link`、`data-disabled`、`data-group-header` |
| 状态叠层 | `.vt-list-item__overlay` | 悬停 6% / 激活 16% `currentColor` |
| 前置 / 后置栏 | `.vt-list-item__prepend` / `.vt-list-item__append` | 含 `.vt-list-item__spacer`（16px） |
| 内容区 | `.vt-list-item__content` | 依次排 `.vt-list-item__title`、`.vt-list-item__subtitle`、默认插槽 |
| 子标题 | `.vt-list-subheader` | `data-vt-part="list-subheader"`、`data-inset`、`data-sticky`、`data-color`；文字在 `.vt-list-subheader__text` |
| 分组 | `.vt-list-group` | `data-vt-part="list-group"`、`data-open`、`data-fluid`、`data-subgroup` |
| 分组内容 | `.vt-list-group__items` | `v-show` 收起；与页头的 `aria-controls` 对应 |

## 进阶说明

### 行为与 DOM 结构

```html
<div
  class="vt-list"
  data-vt-part="list"
  role="list"
  tabindex="0"
  data-density="compact"
  data-lines="one"
  data-color="primary"
>
  <div
    class="vt-list-item"
    role="listitem"
    data-vt-part="list-item"
    data-link
    tabindex="-2"
  >
    <span class="vt-list-item__overlay" aria-hidden="true"></span>
    <span class="vt-list-item__prepend">
      <i class="vt-icon">…</i>
      <span class="vt-list-item__spacer"></span>
    </span>
    <div class="vt-list-item__content">
      <div class="vt-list-item__title" data-vt-part="list-item-title">收件箱</div>
      <div class="vt-list-item__subtitle" data-vt-part="list-item-subtitle">12 封未读</div>
    </div>
    <span class="vt-list-item__append">
      <span class="vt-list-item__spacer"></span>
      <i class="vt-icon">…</i>
    </span>
  </div>
</div>
```

分组额外输出一层：

```html
<div class="vt-list-group" role="presentation" data-vt-part="list-group">
  <div
    class="vt-list-item"
    role="listitem"
    data-group-header
    aria-expanded="false"
    aria-controls="vt-list-group-items-v-2"
  >
    用户管理
  </div>
  <div
    class="vt-list-group__items"
    id="vt-list-group-items-v-2"
    style="display: none"
  >
    <!-- 子列表项 -->
  </div>
</div>
```

- **键盘导航**：列表容器可聚焦（`tabindex="0"`）。焦点进入后落到第一个可聚焦项，`↑` / `↓` 在上一个 / 下一个可点击项之间移动，`Home` / `End` 跳到首尾，到边界后回绕；禁用项与 `display: none` 的收起分组子项会被跳过。输入框内的方向键不会被列表拦截。
- **选中**：一次只保留一个 `value`（单选）。再次点击已选中项取消选中；`mandatory` 阻止取消唯一选中项。`selected` 传数组表示受控，交互只 emit `update:selected`。
- **激活态**：`active` 显式优先；否则分组页头跟随展开状态、带 `to` 的项跟随当前路由（`linkActive`）、其余跟随选中项。激活叠层为 16% `currentColor`，悬停为 6%。
- **分组**：`.vt-list-group__items` 用 `v-show` 收起，`aria-expanded` / `aria-controls` 自动关联到页头。子项默认相对列表缩进 16px；列表内任意一项有 prepend 媒体时（`data-has-prepend`），子项再让出 40px 与标题文字对齐；`fluid` 关闭缩进。
- **链接**：传 `href` 渲染 `<a>`；传 `to` 且在应用里注册了 vue-router 时走 `RouterLink` 的客户端导航，并把当前路由的 `isActive` 映射为激活态。
- 选中、展开、密度等状态全部输出为 `data-*` 钩子，皮肤样式不依赖修饰类名。

### 与 Vuetify VList 的差异

- 组件名 `VList` / `VListItem` / … → `VtList` / `VtListItem` / …；修饰类改为 `data-*` 钩子（如 `v-list-item--active` → `data-active`）。
- 列表语义使用 `role="list"` + `role="listitem"`（Vuetify 为 `listbox` + `option`）；不支持多选与 `aria-selected` 的 option 语义。
- 选中固定为单选（single-leaf），不实现 `selectStrategy`（`leaf` / `independent` / `single-leaf` / `classic`）；`mandatory` 已实现。
- 分组展开固定为多开（multiple）+ 自动展开祖先，不实现 `openStrategy`（`single` / `multiple` / `list`）与 `opened` 的列表策略。
- 未实现数据驱动：`items` / `itemTitle` / `itemValue` / `itemProps` / `itemChildren` / `itemType`。
- 未实现外观类 props：`bgColor` / `baseColor` / `activeColor` / `activeClass` / `border` / `elevation` / `rounded` / `slim` / `theme` / `variant`；`ripple` 固定关闭（默认主题`VListItem: { ripple: false }`）。
- 未实现媒体组件与头像插槽：`VListImg`、`VListItemMedia`、`prependAvatar` / `appendAvatar`。
- `VtListGroup` 未实现 `eager` / `disabled` / `activeColor`；展开动画未实现（直接切换 `v-show`）。
- 组件不包含 Vuetify 的全局 defaults / 主题注册；默认值已按 默认主题`defaults.js` 固化（`density: compact`、`color: primary`、`ripple: false`）。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Table 表格](/components/table)
- [Card 卡片](/components/card)
- [设计令牌](/guide/tokens)
- [主题](/guide/theming)
