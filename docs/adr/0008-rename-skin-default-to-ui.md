# 0008: 默认皮肤包改名 `skin-default` → `ui`

状态：已采纳（2026-12-22）。取代 ADR-0003 中「`Vt*` 组件移入 `@vuetique/skin-default`」的包名与目录。

## 背景

ADR-0003 把对外的 `Vt*` 组件放进 `@vuetique/skin-default`，当时的假设是「一个内核 + 可替换的多套皮肤」。实际演进中只剩一套皮肤，而这个包早已不只是皮肤：它是整个组件库的门面（组件、令牌、样式、图标集），使用者 95% 的 `import` 都指向它。名字里的 `skin-` 反而让新使用者以为要先挑一套皮肤。

模板迁移还剩 69 张票，每张页面票都会新增 `import … from '@vuetique/skin-default'`；改名越晚，需要重扫的文件越多。实测改名当时：843 个文件、1,474 处引用（模板 526 文件、文档站 297 文件）。

## 决策

1. 包名 `@vuetique/skin-default` → `@vuetique/ui`，目录 `packages/skin-default` → `packages/ui`，仓库名 `vuetique-ui` 与包名对齐。
2. 换肤运行时（`createVuetique({ skin })` / `useSkin()` / `applySkin` / `<style data-vt-skin>`）不动：它是 ADR-0001 的运行时概念，与包名无关，改名只替换完整词 `skin-default`。
3. `.vt-*` 类名、`data-vt-*` 钩子、`--vt-*` 令牌一律不动，改名不影响视觉与行为。
4. 历史记录保留原样：ADR-0001、ADR-0002 与被取代的 `.scratch/monorepo`、`.scratch/skin-plugin` 文档里的旧名字不回改。

## 考虑过的方案

- 等所有票据做完再改：零额外协调，但 69 张页面票会持续生产旧名字，收尾时同一批文件要再改一次，总改动量更大。
- 保留 `@vuetique/skin-default`、只加 `@vuetique/ui` 别名：省一次全仓替换，但长期维护两条导入路径，违背「不留 shim」。

## 后果

- 消费方（模板、文档站）的 `import` 与 `package.json` 依赖全部改为 `@vuetique/ui`；`npm install` 重新链接 workspace。
- 文档站「皮肤」章节继续用「默认皮肤」描述 `@vuetique/ui` 的角色，措辞与包名解耦。
