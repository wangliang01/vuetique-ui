# 0003: 共享底座 + 精简皮肤协议 + 文档站重做（v0.1 重构）

状态：已采纳（2026-12-20）。本 ADR 部分取代 ADR-0001（配方皮肤 `parts` / `mergeSkin` / `resolvePart` / Tailwind・UnoCSS 皮肤）与 ADR-0002（5 包结构与 `apps/course`）。

## 背景

按「成熟商用组件库」而非「教学 Demo」重新评估后，确认旧架构的三个问题：

1. **皮肤协议太重**：`Skin = { name, tokens, parts, css }` 里的 `parts`（部件 → 类名配方，可为 `(props) => string`）是专为 Tailwind / UnoCSS 原子类皮肤设计的。用户明确「前面的 tailwind、unocss 可以不用了」——配方随之失去存在理由，只剩维护成本。
2. **内核缺少共享底座**：旧的 Switch / Select 各自处理受控状态、id、浮层、集合注册，每加一个组件都要复制一遍。
3. **对外呈现不成熟**：旧的课程页（`apps/course`）是教学 Demo，文档站是无示例的纯 markdown；没有品牌标识，默认 UI 偏简陋。

## 决策

### 1. 共享底座（`packages/core/src/internal/`）

| 模块 | 职责 |
| --- | --- |
| `Primitive` + `Slot` | 无头组件的根元素抽象；`asChild` 把属性/事件合并到唯一子元素（`cloneVNode`） |
| `useControllableState` | 受控 / 非受控统一入口（`modelValue`、`open` 等） |
| `useVtId` | 基于 Vue 3.5 `useId` 的 SSR 稳定 id |
| `Collection` | 子项有序注册表（getter 取文本/禁用态、按 DOM 顺序排序、id 身份） |
| `useDismissableLayer` | 点击外部 / Esc 关闭，模块级层栈只关最上层；trigger 不触发 dismiss |
| `Portal` | 延迟挂载的 Teleport（SSR 安全）；定位交给 `@floating-ui/vue`（offset / flip / shift / autoUpdate） |

新增无头组件必须优先复用这些底座，不允许在组件里另写一套。

### 2. 皮肤协议精简为 `{ name, tokens?, css? }`

```ts
interface Skin {
  name: string
  tokens?: Record<`--vt-${string}`, string>
  css?: string
}
```

- **删除 `parts`、`mergeSkin`、`resolvePart`**。皮肤不再持有类名；样式直接以 `[data-vt-part='…'][data-state='…']` / `[data-highlighted]` / `[data-disabled]` 定位部件——这条缝本来就由内核 DOM 输出。
- **删除 `packages/skin-tailwind`、`packages/skin-unocss`、`apps/course`**（以及 `class-variance-authority` 依赖）。
- 皮肤运行时（`createVuetique({ skin })`、`useSkin()`、`applySkin`）保留：`applySkin` 把 `tokens` 写成 `<html>` 内联变量并注入 `<style data-vt-skin>`，切换时先清理上一套。

### 3. `Vt*` 组件移入 `@vuetique/ui`

- `@vuetique/core` 只放无头组件（`SwitchRoot` / `SwitchThumb` / `SelectRoot` / `SelectTrigger` / `SelectContent` / `SelectItem`）+ 底座 + 运行时，0 行视觉 CSS。
- `@vuetique/ui` 放对外的 `Vt*` 组件（`VtSwitch`、`VtSelect`）与 `index.css`：`Vt*` 组件负责 API 便利层与默认样式，样式全在 CSS 里按 CSS 变量与 data 属性取值。

### 4. `VtConfigProvider` 全局配置

`@vuetique/core` 新增 `VtConfigProvider` + `useConfig()`：`locale`（内置文案）、`dir`、`zIndex`、`portalContainer`（浮层容器）、`nonce`。可嵌套，内层只覆盖声明字段。

### 5. 视觉重设计

- **默认皮肤**：松石青（teal）品牌——亮色 primary `#0f766e`（teal-700，配白字 5.4:1 达 WCAG AA）、暗色 primary `#2dd4bf`（teal-400，配深色字）；两层令牌（色板 → 语义）；`.vt-theme-dark` / `[data-vt-theme='dark']` 暗色；`sm / md / lg` 尺寸、`primary / success / danger` 意图。初版曾用紫罗兰 `#7c3aed` + 渐变标题，因「紫→靛蓝渐变」是 AI 生成 UI 的刻板配色而整体换为 teal（顺带呼应 boutique 意象）；Hero 标题改为纯色，不再使用渐变文字。
- **深色荧光皮肤**：纯黑底 + 分层深灰 + 荧光绿主色 + 小圆角；约 30 个语义令牌 + 4 条部件级 CSS 覆写（开关辉光、展开外圈、选中项底色、浮层阴影），用于验证皮肤机制能否表达强风格化外观。
- **Logo**：折叠丝带 `vt` 图形（`apps/docs/public/logo.png` 亮色、`/logo-dark.png` 暗色适配、`/favicon.png` 圆角徽章）。
- 组件 CSS 约定：颜色只出现在色板层；状态只认 DOM 属性；变体只认 `data-size` / `data-intent`；浮层入场动画用 `translate` 属性，不碰 Floating UI 占用的内联 `transform`；遵守 `prefers-reduced-motion`。

### 6. 文档站重做（`apps/docs`，VitePress 自定义主题）

- `Demo` 组件：`import.meta.glob` 取 `demos/**/*.vue` 组件实时渲染 + `?raw` 取源码，自带极简 Vue SFC 语法着色、复制按钮、折叠。
- 内容：指南 5 篇（什么是 Vuetique、快速上手、实现原理、皮肤机制、设计令牌）、组件 3 篇（Switch、Select、ConfigProvider）、皮肤 2 篇（默认、深色荧光）。
- `Layout.vue` 按路由换肤：`/skins/accent` 调 `useSkin().setSkin(accentSkin)`，离开恢复（SSR 同步执行，避免 hydration mismatch）。

### 7. 测试策略

- Vitest + happy-dom + `@vue/test-utils` + `vitest-axe` + `renderToString` SSR 冒烟；root `vitest.config.ts` 用 alias 直指各包 `src`，改源码无需先 build。
- 当前基线：5 个测试文件 / 32 个用例。

## 关键踩坑（详述见文档站「实现原理」）

- **Vue Boolean prop 陷阱**：未传的 Boolean prop 会被 cast 成 `false`；`useControllableState` 用 `prop !== undefined` 判断是否受控就会误判。必须在 `withDefaults` 里显式写 `modelValue: undefined` / `open: undefined`。
- **`asChild` 与 `<slot/>`**：插槽内容经转发会包一层 Fragment，`cloneVNode` 合并不上去；`Slot` 需递归展开 Fragment、跳过注释/文本节点后取第一个元素。
- **Select typeahead 时序**：菜单刚打开时选项（Portal 内）可能尚未注册，需要保留 pending 查询等注册完成再定位；关闭状态下输入要重置上次的缓冲。
- **SSR hydration**：凡影响首帧文本的皮肤状态，SSR 与客户端 setup 必须执行同一逻辑。

## Considered Options

- **保留 `parts` 配方 + Tailwind / UnoCSS 皮肤**：用户已放弃两者，配方成空壳，排除。
- **`Vt*` 组件留在 `@vuetique/core`**：core 混入视觉组件与 CSS，无头定位被稀释，排除。
- **皮肤只允许覆盖 tokens、不要 `css` 字段**：做不了辉光、浮层阴影这类部件级覆写，保留可选 `css`。
- **文档站继续纯静态 markdown**：满足不了「每个组件都有文档 + 实时教学示例」，排除。

## Consequences

- ADR-0001 的 `parts` / `mergeSkin` / `resolvePart` / Tailwind・UnoCSS 皮肤被取代；「一条缝」（`data-vt-part` / `data-state` / `aria-*`）与 `applySkin` 注入机制保留。
- ADR-0002 的 5 库 + `apps/course` 收敛为 3 库（`core` / `ui` / 皮肤包）+ `apps/docs`。
- 新组件的完成标准（DoD）：core 底座（如需）→ ui 组件 + CSS → 测试（行为 / axe / SSR）→ 文档页 + 实时示例 → 更新文档侧边栏。
- 尚未做：Changesets 发版、构建体积预算、Wave A 基础控件（Button / Input / Checkbox / RadioGroup / FormField 等）。
