# 0007: 组件 API 与命名照 Vuetify 设计

状态：已采纳（2026-12-20）。取代此前「组件 API 用我们自己的 props 规范（variant solid/soft… + intent）」的默认约定。

## 背景

用 vuetique-ui 重构管理后台项目时，页面里有 10,530 处 Vuetify 组件调用（`VBtn`、`VCard`、`VTextField`…）。组件 API 若继续用自有的 props 词汇（旧按钮组件的 `variant="solid|soft"` + `intent`），每处调用都要换算；用户拍板直接照 Vuetify 的设计，让迁移接近 `V`→`Vt` 前缀替换。

## 决策

1. 组件名照 Vuetify 一一对应：`VBtn` → `VtBtn`、`VTextField` → `VtTextField`、`VCard` → `VtCard`、`VCardText` → `VtCardText`、`VIcon` → `VtIcon`、`VRow` → `VtRow`、`VCol` → `VtCol`……现有按钮 / 输入等自有组件一并改名。
2. props 用 Vuetify 的词汇与语义：`color`、`variant`（flat / tonal / outlined / text / elevated / plain）、`size`、`density`、`rules` 等；只实现 默认主题页面实际用到的 props 子集（加少量通用件），不追 Vuetify 全量。
3. 现有 7 个 Vt 组件的 API、文档 demo、测试同步改成 Vuetify 风格。

## 考虑过的方案

- 坚持自有 props 规范、页面迁移时换算：组件库设计更独立，但 10,530 处调用都要改写法，迁移成本更高。
- 组件同时兼容两套 props：背上两套词汇，文档与类型复杂。

## 后果

- 组件库的对外 API 词汇与 Vuetify 对齐；内部无头内核与 `data-vt-*` 契约不变，Vuetify 的 props 在组件壳里映射到现有令牌与变体。
- 现有 7 个组件的对外 API 是一次破坏性变更（文档 demo、测试锁值要跟着改）。
- `color="secondary|info|warning…"` 依赖 ADR-0005 补齐的语义令牌。
