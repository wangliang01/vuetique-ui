# 0004: 主题系统——主色种子派生亮 / 暗品牌令牌，取代皮肤机制

状态：已采纳（2026-12-20）。本 ADR 部分取代 ADR-0003 第 2 节（皮肤协议 `{ name, tokens?, css? }`）与第 5 节中的深色荧光皮肤部分。

## 背景

ADR-0003 保留的皮肤机制经过文档重写阶段的使用，暴露出三个问题：

1. **使用成本高**：皮肤是 `{ name, tokens?, css? }` 数据对象，业务方想「换一套品牌色」得自己维护几十个语义令牌值，或者写一段 CSS。
2. **真实诉求单一**：绝大多数定制只是「给我一个主色，其余自动配好」。把整套皮肤对象作为对外唯一的换肤方式，过于沉重。
3. **实现有缺陷**：`applySkin` 把令牌写到 `<html>` 内联样式，优先级高于 `.vt-theme-dark` 主题类，自定义皮肤在深色模式下不会切到对应的暗色令牌。

## 决策

### 1. 主题 = 一个主色种子

```ts
app.use(createVuetique()) // 内置默认主题（手工调校的松石青），不注入任何样式
app.use(createVuetique({ theme: '#0284c7' })) // 传入主色自动派生
```

运行时通过 `useTheme()` 切换：

```ts
const { theme, setTheme } = useTheme()
setTheme('#7c3aed') // 立即全局生效
setTheme(null) // 回到 createVuetique 传入的初始主题（未传则回到内置默认）
```

### 2. 派生规则（`deriveTheme`，纯函数，不碰 DOM）

- 种子只取**色相**与**彩度比例**（种子彩度 ÷ 种子明度下 sRGB 色域上限），明度由算法按角色重新计算；目标色按同一比例取各自明度下的色域上限，天然落在 sRGB 内且亮 / 暗保持同一鲜艳度。
- 色彩空间用 OKLCH；对比度用 WCAG 相对亮度，二分求解明度。
- 每个种子派生亮、暗各 6 个品牌令牌，保证的对比度见 `docs/guide/theming.md` 的规则表：
  - 亮色 `primary` 对白 5.5:1、`hover` 4.55:1（仍满足 AA）、`active` 7.6:1；`focus-ring` 同 `hover`；`soft` 明度 0.975、彩度为主色 16%；`on-primary` 恒为白色。
  - 暗色 `primary` 固定 OKLCH 明度 0.785，`hover` +0.07、`active` −0.04；`on-primary` 取同色相深色、与主色对比 7.8:1；`soft` 为主色 14% 不透明度；`focus-ring` 同 `primary`。（2026-12-20 更新：随 ADR-0005 暗色基准表面改为 默认主题`#2F3349`，`primary` / `hover` / `active` 对 `#2F3349` 分别约 5.8–6.9:1 / 7.6–8.8:1 / 4.9–6.0:1；原基准 `#18181b` 与 active −0.08 废止。）
- 只覆盖 6 个品牌令牌（`--vt-color-primary` / `-hover` / `-active` / `-soft` / `--vt-color-on-primary` / `--vt-color-focus-ring`），其他语义令牌不变。

### 3. 注入方式

`applyTheme` 在 `<head>` 维护单个 `<style data-vt-theme>`，含两段与 `tokens.css` 完全相同的选择器（亮在前、暗在后）：

```css
:root, .vt-theme-light, [data-vt-theme='light'] { /* 亮色 6 个令牌 */ }
.vt-theme-dark, [data-vt-theme='dark'] { /* 暗色 6 个令牌 */ }
```

靠文档顺序靠后后写覆盖；不写 `<html>` 内联变量，避免压过主题类。传入 `null` 时移除该 `<style>`。

### 4. 删除皮肤体系

- 删除 `Skin` 类型、`applySkin`、`useSkin`、`<style data-vt-skin>` 与 `packages/skin-accent`。
- 圆角、字体、阴影等非颜色定制仍可通过覆盖语义令牌完成；不再提供「一次替换全部语义令牌 + 追加 CSS」的第三方皮肤协议。
- 默认主题不变：不传 `theme` 时不注入任何东西，继续使用 `tokens.css` 里手工调校的松石青（`#0f766e` 种子派生结果与之非常接近）。（已由 ADR-0005 取代：默认主题改为管理后台风格色板。）

## 后果

- 正面：业务方只需记住一个主色；亮 / 暗两套始终可用且对比度有测试兜底；注入不再破坏深色模式。
- 取舍：不能再用一个对象整体替换整套皮肤的外观（如强风格化皮肤）；需要非颜色定制时回到覆盖语义令牌或写局部 CSS。
- 文档站移除皮肤演示页，新增 `guide/theming.md` 与 `demos/theme/{switch,palette}.vue`。
