/** 栅格列宽：1–12 / 'auto' / 等宽（true 或空字符串） */
export type GridSpan = string | number | boolean | null

/** 栅格偏移 / 排序：数字或字符串（order 支持 first / last） */
export type GridOffset = string | number | null
export type GridOrder = string | number | null

export type GridAlignSelf = 'auto' | 'start' | 'end' | 'center' | 'baseline' | 'stretch'
export type GridAlign = 'start' | 'end' | 'center' | 'baseline' | 'stretch'
export type GridJustify =
  'start' | 'end' | 'center' | 'space-between' | 'space-around' | 'space-evenly'
/** align-content 没有 baseline 取值（CSS 无此组合），单独排除 */
export type GridAlignContent =
  Exclude<GridAlign, 'baseline'> | 'space-between' | 'space-around' | 'space-evenly'
