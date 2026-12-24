# Vuetique UI

基于 Vue 3.5 的组件库：无头内核（像 Reka UI 一样管行为与无障碍）+ 默认皮肤（Vuetique 默认主题 + 主色种子派生主题）。架构见 `docs/adr/0004-theme-system.md`、`docs/adr/0003-shared-foundation-and-slim-skin.md`（当前），与 0001 / 0002（部分被取代）。

## Language

**内核（Headless Core）**：
`@vuetique/core` 里的无头组件（`ButtonRoot`、`InputRoot`、`CheckboxRoot`、`CheckboxIndicator`、`RadioGroupRoot`、`RadioGroupItem`、`RadioGroupIndicator`、`SwitchRoot`、`SwitchThumb`、`SelectRoot`、`SelectTrigger`、`SelectContent`、`SelectItem`），只负责状态、键盘、WAI-ARIA 与 DOM 钩子，0 行视觉 CSS。
_Avoid_: 无头层、primitives 层（指包结构时可用 `primitives/` 目录名）

**一条缝（Skin Contract）**：
内核与样式层（默认皮肤）之间唯一的约定面：部件钩子 `data-vt-part` + 状态属性 `data-state` / `data-disabled` / `data-highlighted` + `aria-*` / `role`。皮肤只认这些属性，不认类名、不认组件名。
_Avoid_: 适配层、接口层

**部件钩子（data-vt-part）**：
内核在每个 DOM 部件上输出的稳定标识，如 `button`、`input`、`checkbox`、`checkbox-indicator`、`radio-group`、`radio`、`radio-indicator`、`switch-root`、`switch-thumb`、`select-root`、`select-trigger`、`select-content`、`select-item`。皮肤靠它定位部件。
_Avoid_: class 选择器、组件名

**状态自描述（data-state）**：
内核把状态直接写在 DOM 上（`checked` / `unchecked` / `open` / `closed`），样式只读 DOM 状态，不需要 JS 参与；布尔状态用 `data-disabled` / `data-highlighted` 这类存在即生效的属性。
_Avoid_: 状态类名

**共享底座（internal）**：
`@vuetique/core` 的 `internal/`：`Primitive` + `Slot`（`asChild`）、`useControllableState`、`useVtId`、`Collection`、`useDismissableLayer`、`Portal`、`formField`（FormField 上下文）。所有无头组件都建在它上面，不另起炉灶。
_Avoid_: 工具函数、helpers

**字段上下文（FormField Context）**：
`provideFormField` / `useFormField` 提供的一组 `ComputedRef`：`id`、`labelId`、`describedBy`、`invalid`、`required`、`disabled`。字段外壳（`VtFormField`）提供，内部控件自动接上；控件上的显式 prop 优先于上下文。
_Avoid_: 表单 store、字段状态

**主题（Theme）**：
一个主色种子（`#rgb` / `#rrggbb`）。算法只取它的色相与彩度比例，按 WCAG 对比度目标派生亮 / 暗两套共 6 个品牌令牌（primary / hover / active / soft / on-primary / focus-ring）；其他语义令牌不变。默认主题 = 默认皮肤里手工调校的 默认主题亮 / 暗全色板与字体 / 形状令牌（见 ADR-0005），不传 `theme` 时不注入任何值。
_Avoid_: 皮肤（旧机制，已移除）、换肤（口语可用，但指切换主题色）

**令牌（Design Tokens）**：
`--vt-*` CSS 变量：两层颜色结构（色板 → 语义令牌）+ 字体、排版、圆角、阴影等基础令牌；换色只覆盖语义令牌。
_Avoid_: 颜色变量

**主题运行时（createVuetique / useTheme / applyTheme / deriveTheme）**：
`createVuetique({ theme, nonce })` 注册初始主题；`useTheme()` 返回 `{ theme, setTheme }` 供运行时切换（`setTheme(null)` 回到初始主题）；`deriveTheme(color)` 是纯函数，把种子派生成亮 / 暗两套品牌令牌；`applyTheme` 维护单个 `<style data-vt-theme>`（亮 / 暗两段规则，不写内联变量），传 `null` 时移除。
_Avoid_: 主题挂载、皮肤运行时

**配置提供者（VtConfigProvider / useConfig）**：
`@vuetique/core` 的全局配置注入：`locale`、`dir`、`zIndex`、`portalContainer`、`nonce`；可嵌套，内层只覆盖声明字段。
_Avoid_: 全局变量、settings

**默认皮肤（@vuetique/ui）**：
官方皮肤：对外 `Vt*` 组件（`VtBtn`、`VtTextField`、`VtCheckbox`、`VtRadioGroup`、`VtFormField`、`VtSwitch`、`VtSelect` 等薄壳）+ `index.css`（两层令牌、暗色主题、组件样式）。
_Avoid_: 组装组件、包装组件

**组件壳（Vt\*）**：
`@vuetique/ui` 里带样式的对外组件：把无头组件与类名、插槽、`data-*` 状态钩子组合起来。样式本身全在 CSS 里。
_Avoid_: 便利层（旧术语，已废弃）

**实时示例（Demo）**：
文档站 `apps/docs/demos/` 下的 Vue 单文件组件，由 `Demo` 组件实时渲染并附源码。每个新组件必须配。
_Avoid_: 演示页、playground、课程
