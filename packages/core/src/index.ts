/**
 * @vuetique/core —— 无头内核 + 共享底座 + 配置 / 主题运行时
 *
 *   internal/   共享底座：Primitive / Slot、useControllableState、useVtId、Collection、
 *               DismissableLayer、Portal（Floating UI 定位由浮层组件直接使用）
 *   config/     VtConfigProvider + useConfig（locale / dir / zIndex / portalContainer / nonce）
 *   theme/      createVuetique + useTheme + applyTheme + deriveTheme（主色种子派生亮 / 暗品牌令牌）
 *   primitives/ 无头组件：Switch、Select（0 行视觉 CSS，只输出 data-vt-part / data-state / aria-*）
 *
 * 默认皮肤（VtSwitch / VtSelect 等带样式的组件）在 @vuetique/ui。
 */
export * from './internal/public'
export * from './config'
export * from './theme'
export * from './primitives'
