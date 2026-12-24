import type { FormRule } from './formContext'

/** 便利层 VtRadioGroup 的选项数据结构 */
export interface RadioOption {
  label: string
  value: string
  disabled?: boolean
}

/** VtCard 的视觉变体（对齐 Vuetify VCard） */
export type CardVariant = 'elevated' | 'flat' | 'tonal' | 'outlined' | 'text' | 'plain'

/** VtAvatar 的视觉变体（对齐 Vuetify VAvatar） */
export type AvatarVariant = 'elevated' | 'flat' | 'tonal' | 'outlined' | 'text' | 'plain'

/** VtAvatar 的圆角取值（对齐 Vuetify rounded：true / false / 0 / sm / lg / xl / pill / circle / shaped） */
export type AvatarRounded = boolean | number | string

/** VtCard 的圆角取值（对齐 Vuetify rounded：true / false / 0 / sm / lg / xl / pill / circle / shaped） */
export type CardRounded = boolean | number | string

/** VtImg 的图片源：URL 字符串，或 Vuetify 风格对象（src / srcset / aspect） */
export interface ImageSource {
  src?: string
  srcset?: string
  aspect?: number | string
}

/** VtAutocomplete / VtCombobox 的选项数据（custom-filter 回调里第三个参数） */
export interface AutocompleteItemData {
  key: string
  item: unknown
  /** 原始 item（Vuetify transformed item 的 raw），custom-filter 可直接取原始字段 */
  raw: unknown
  title: string
  value: unknown
  disabled: boolean
}

/** VtAutocomplete / VtCombobox 的自定义过滤回调：返回 true 表示命中 */
export type CustomFilter = (value: unknown, query: string, item: AutocompleteItemData) => boolean

/** VtAlert 的提示类型（对齐 Vuetify VAlert type） */
export type AlertType = 'success' | 'info' | 'warning' | 'error'

/** VtAlert 的视觉变体（对齐 Vuetify VAlert variant） */
export type AlertVariant = 'elevated' | 'flat' | 'tonal' | 'outlined' | 'text' | 'plain'

/** VtAlert 的行高密度（对齐 Vuetify density） */
export type AlertDensity = 'default' | 'comfortable' | 'compact'

/** VtTable 的行高密度（对齐 Vuetify density） */
export type TableDensity = 'default' | 'comfortable' | 'compact'

/** VtProgressLinear 的容器圆角：存在即胶囊形（对齐 Vuetify rounded） */
export type ProgressRounded = boolean | number | string

/** VtChip 的视觉变体（对齐 Vuetify VChip） */
export type ChipVariant = 'elevated' | 'flat' | 'tonal' | 'outlined' | 'text' | 'plain'

/** VtChip 的尺寸档位（对齐 Vuetify useSize） */
export type ChipSize = 'x-small' | 'small' | 'default' | 'large' | 'x-large'

/** VtTooltip 的弹出方向（对齐 Vuetify location：side 可带第二个词 start / center / end） */
export type TooltipLocation =
  | 'top'
  | 'bottom'
  | 'start'
  | 'end'
  | 'left'
  | 'right'
  | `${'top' | 'bottom'} ${'start' | 'center' | 'end'}`
  | `${'start' | 'end' | 'left' | 'right'} ${'top' | 'center' | 'bottom'}`

/** VtTooltip 的过渡名（对齐 Vuetify 过渡名；false 关闭过渡） */
export type TooltipTransition =
  false | 'fade-transition' | 'scale-transition' | 'scroll-x-transition' | 'scroll-y-transition'

/** VtMenu 的定位策略：connected 跟随触发器；static 交给 content-class 的 CSS */
export type MenuLocationStrategy = 'connected' | 'static'

/** VtMenu 浮层的 Floating UI placement（解析 location 后的结果） */
export type MenuPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end'

/** VtBtnToggle 的视觉变体（对齐 Vuetify VBtnGroup / VBtn） */
export type BtnToggleVariant = 'elevated' | 'flat' | 'tonal' | 'outlined' | 'text' | 'plain'

/** VtBtnToggle 的密度（对齐 Vuetify density） */
export type BtnToggleDensity = 'default' | 'comfortable' | 'compact'

/** VtTextField 的视觉变体（对齐 Vuetify VField variant 子集） */
export type TextFieldVariant = 'outlined' | 'underlined' | 'plain' | 'solo' | 'filled'

/** VtTextField 的密度（对齐 Vuetify density） */
export type TextFieldDensity = 'default' | 'comfortable' | 'compact'

/** VtInput 的密度（对齐 Vuetify density；null 表示不输出 data-density） */
export type InputDensity = 'default' | 'comfortable' | 'compact' | null

/** VtInput 的 prepend / append 排布（对齐 Vuetify VInput direction） */
export type InputDirection = 'horizontal' | 'vertical'

/** VtTextField 与 VtTextarea 共用的字段外壳属性 */
export interface TextFieldProps {
  modelValue?: string | null
  defaultValue?: string | null
  label?: string
  variant?: TextFieldVariant
  density?: TextFieldDensity
  color?: string
  clearable?: boolean
  clearIcon?: string
  persistentClear?: boolean
  rules?: FormRule[]
  hint?: string
  persistentHint?: boolean
  placeholder?: string
  persistentPlaceholder?: boolean
  messages?: string | string[]
  errorMessages?: string | string[]
  error?: boolean
  hideDetails?: boolean | 'auto'
  maxErrors?: number | string
  validateOn?: string
  type?: string
  active?: boolean
  dirty?: boolean
  prependIcon?: string
  appendIcon?: string
  prependInnerIcon?: string
  appendInnerIcon?: string
  counter?: boolean | number | string
  counterValue?: number | ((value: string | null) => number | string)
  persistentCounter?: boolean
  maxlength?: number | string
  readonly?: boolean
  disabled?: boolean
  required?: boolean
  id?: string
  autofocus?: boolean
  'onClick:prepend'?: (event: Event) => void
  'onClick:append'?: (event: Event) => void
  'onClick:prependInner'?: (event: Event) => void
  'onClick:appendInner'?: (event: Event) => void
  'onClick:clear'?: (event: Event) => void
  singleLine?: boolean
  /** 前置 / 后置文本（货币符号、单位） */
  prefix?: string
  suffix?: string
}

/** VtTextarea 在共享字段属性上增加的多行输入设置 */
export interface TextareaProps extends TextFieldProps {
  autoGrow?: boolean
  rows?: number | string
  maxRows?: number | string
  noResize?: boolean
}

/** VtOtpInput 的格子视觉变体（对齐 Vuetify VField variant 子集） */
export type OtpInputVariant = TextFieldVariant

/** VtOtpInput 的属性（对齐 Vuetify VOtpInput，并接入 VtForm / VtFormField 校验） */
export interface OtpInputProps {
  modelValue?: string | number | null
  /** 格子数量，默认 6 */
  length?: number | string
  /** 输入类型：number 只接受数字；text / password 等原样透传 */
  type?: string
  /** 遮罩显示（等价于 type=password） */
  masked?: boolean
  /** 格子之间的分组分隔符 */
  divider?: string
  /** 聚焦时所有格子一起高亮 */
  focusAll?: boolean
  /** 每格的无障碍名称前缀，最终为「label + 序号」 */
  label?: string
  placeholder?: string
  autofocus?: boolean
  variant?: OtpInputVariant
  density?: TextFieldDensity
  color?: string
  loading?: boolean | string
  disabled?: boolean
  error?: boolean
  rules?: FormRule[]
  errorMessages?: string | string[]
  validateOn?: string
  required?: boolean
  id?: string
}

/** VtSlideGroup 的方向与箭头显示策略（对齐 Vuetify VSlideGroup） */
export type { SlideGroupDirection, SlideGroupShowArrows } from '@vuetique/core'

/** VtSnackbar 的显示位置（对齐 Vuetify location：side 可带第二个词 start / center / end） */
export type SnackbarLocation =
  | 'top'
  | 'bottom'
  | 'start'
  | 'end'
  | 'left'
  | 'right'
  | 'center'
  | `${'top' | 'bottom'} ${'start' | 'center' | 'end'}`
  | `${'start' | 'end' | 'left' | 'right'} ${'top' | 'center' | 'bottom'}`

/** VtSnackbar 的视觉变体（对齐 Vuetify variant） */
export type SnackbarVariant = 'elevated' | 'flat' | 'tonal' | 'outlined' | 'text' | 'plain'

/** VtSnackbar 的过渡名（对齐 Vuetify 过渡名；false 关闭过渡） */
export type SnackbarTransition =
  | false
  | 'v-snackbar-transition'
  | 'snackbar-transition'
  | 'fade-transition'
  | 'scale-transition'
  | 'scroll-x-transition'
  | 'scroll-y-transition'
  | 'scroll-y-reverse-transition'
  | 'slide-y-transition'
