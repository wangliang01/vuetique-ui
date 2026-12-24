# 0002: 项目更名为 vuetique-ui

项目名由 `headless-ui-craft` 改为 `vuetique-ui`（Vue + boutique 精品店），仓库目录名同步改为 `vuetique-ui`。

## 命名依据与事实核查（2026-12-20）

- npm：`vuetique-ui`、`vuetique` 均返回 404（未占用）；npm 搜索 0 条。
- GitHub：搜索 `vuetique-ui` 0 条；`vuetique` 仅命中 `AbsoluteWebServices/vuetique-theme`（Vue Storefront 主题，2020-08-26 最后推送，40 星，无冲突）。
- 已知风险：与 Vuetify 只差三个字母、读音相近，可能被误认为 Vuetify 相关；接受这个代价——一眼能认出是 Vue UI 库，「精品店」的意象也暗合「可换装」的皮肤层。

## 已改的位置

- 目录名：`headless-ui-craft` → `vuetique-ui`
- `package.json` / `package-lock.json` 的 `name`
- `index.html` title → `Vuetique UI · 实验台`
- `src/playground/WorkbenchLayout.vue` 品牌名 → `Vuetique UI`
- `AGENTS.md` 标题、`TUTORIAL.md` 路径、`src/components/index.ts` 注释、`src/components/styles/tokens.css` 注释

## 待迁移

- CSS 前缀 `--huc-`（以及 `.huc-theme-dark`、`.cva-*` 类名）仍是旧名遗留，按 ADR-0001 迁移为 `--vt-` / `vt-*`。

## Considered Options

- **保留 `headless-ui-craft`**：只描述无头，不体现可换肤的定位；headless 是通用词，不利于搜索。
- **`vuetique-ui`**：独特、可搜、有含义（精品店，暗合可换装）。
