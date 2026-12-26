/**
 * @vuetique/ui —— Vuetique UI 的默认皮肤
 *
 *   - VtBtn / VtTextField / VtCheckbox / VtRadioGroup / VtRadio / VtFormField
 *   - VtSwitch / VtSelect：带样式的对外组件
 *   - VtExpandTransition / VtFadeTransition / VtScaleTransition / VtSlideXReverseTransition：过渡封装
 *   - VtTooltip：悬浮提示（hover / focus 触发、location、open-delay、content 插槽）
 *   - index.css：设计令牌 + 组件样式（消费方 import '@vuetique/ui/index.css'）
 */
import './styles/index.css'

export { default as VtBtn } from './components/VtBtn.vue'
export { default as VtBtnToggle } from './components/VtBtnToggle.vue'
export { default as VtSlideGroup } from './components/VtSlideGroup.vue'
export { default as VtSlideGroupItem } from './components/VtSlideGroupItem.vue'
export { default as VtTextField } from './components/VtTextField.vue'
export { default as VtFileInput } from './components/VtFileInput.vue'
export { default as VtTextarea } from './components/VtTextarea.vue'
export { default as VtOtpInput } from './components/VtOtpInput.vue'
export { default as VtCheckbox } from './components/VtCheckbox.vue'
export { default as VtRadioGroup } from './components/VtRadioGroup.vue'
export { default as VtRadio } from './components/VtRadio.vue'
export { default as VtRating } from './components/VtRating.vue'
export { default as VtForm } from './components/VtForm.vue'
export { default as VtFormField } from './components/VtFormField.vue'
export { default as VtLabel } from './components/VtLabel.vue'
export { default as VtInput } from './components/VtInput.vue'
export { default as VtField } from './components/VtField.vue'
export {
  useForm,
  type FormContext,
  type FormValidationResult,
  type FormRule
} from './components/formContext'
export { default as VtSwitch } from './components/VtSwitch.vue'
export { default as VtSlider } from './components/VtSlider.vue'
export { default as VtRangeSlider } from './components/VtRangeSlider.vue'
export { default as VtSelect } from './components/VtSelect.vue'
export { default as VtAutocomplete } from './components/VtAutocomplete.vue'
export { default as VtCombobox } from './components/VtCombobox.vue'
export { default as VtMenu } from './components/VtMenu.vue'
export { default as VtDialog } from './components/VtDialog.vue'
export { default as VtSnackbar } from './components/VtSnackbar.vue'
export { default as VtSkeletonLoader } from './components/VtSkeletonLoader.vue'
export { default as VtExpansionPanels } from './components/VtExpansionPanels.vue'
export { default as VtExpansionPanel } from './components/VtExpansionPanel.vue'
export { default as VtExpansionPanelTitle } from './components/VtExpansionPanelTitle.vue'
export { default as VtExpansionPanelText } from './components/VtExpansionPanelText.vue'
export { default as VtTimeline } from './components/VtTimeline.vue'
export { default as VtTimelineItem } from './components/VtTimelineItem.vue'
export { default as VtLayout } from './components/VtLayout.vue'
export { default as VtMain } from './components/VtMain.vue'
export { default as VtAppBar } from './components/VtAppBar.vue'
export { default as VtAppBarTitle } from './components/VtAppBarTitle.vue'
export { default as VtToolbar } from './components/VtToolbar.vue'
export { default as VtToolbarTitle } from './components/VtToolbarTitle.vue'
export { default as VtToolbarItems } from './components/VtToolbarItems.vue'
export { default as VtRow } from './components/VtRow.vue'
export { default as VtCol } from './components/VtCol.vue'
export { default as VtContainer } from './components/VtContainer.vue'
export { default as VtSpacer } from './components/VtSpacer.vue'
export { default as VtCard } from './components/VtCard.vue'
export { default as VtCardItem } from './components/VtCardItem.vue'
export { default as VtCardTitle } from './components/VtCardTitle.vue'
export { default as VtCardText } from './components/VtCardText.vue'
export { default as VtCardSubtitle } from './components/VtCardSubtitle.vue'
export { default as VtCardActions } from './components/VtCardActions.vue'
export { default as VtAlert } from './components/VtAlert.vue'
export { default as VtAlertTitle } from './components/VtAlertTitle.vue'
export { default as VtDivider } from './components/VtDivider.vue'
export { default as VtIcon } from './components/VtIcon.vue'
export { registerIconifyCollection, defaultIcons } from './icons'
export type { DefaultIconName } from './icons'
export { default as VtResponsive } from './components/VtResponsive.vue'
export { default as VtImg } from './components/VtImg.vue'
export { default as VtAvatar } from './components/VtAvatar.vue'
export { default as VtTable } from './components/VtTable.vue'
export { default as VtBadge } from './components/VtBadge.vue'
export { default as VtChip } from './components/VtChip.vue'
export { default as VtList } from './components/VtList.vue'
export { default as VtListItem } from './components/VtListItem.vue'
export { default as VtListItemTitle } from './components/VtListItemTitle.vue'
export { default as VtListItemSubtitle } from './components/VtListItemSubtitle.vue'
export { default as VtListItemAction } from './components/VtListItemAction.vue'
export { default as VtListSubheader } from './components/VtListSubheader.vue'
export { default as VtListGroup } from './components/VtListGroup.vue'
export {
  VtExpandTransition,
  VtFadeTransition,
  VtScaleTransition,
  VtSlideXReverseTransition
} from './components/transitions'
export { default as VtProgressLinear } from './components/VtProgressLinear.vue'
export { default as VtProgressCircular } from './components/VtProgressCircular.vue'
export { default as VtTooltip } from './components/VtTooltip.vue'
export type {
  RadioOption,
  ImageSource,
  AutocompleteItemData,
  CustomFilter,
  TooltipLocation,
  TooltipTransition
} from './components/types'
export type {
  AvatarVariant,
  AvatarRounded,
  CardVariant,
  CardRounded,
  TableDensity,
  ChipVariant,
  ChipSize
} from './components/types'
export type { ProgressRounded } from './components/types'
export type { AlertType, AlertVariant, AlertDensity } from './components/types'
export type {
  BtnToggleVariant,
  BtnToggleDensity,
  TextFieldVariant,
  TextFieldDensity,
  TextFieldProps,
  TextareaProps,
  OtpInputVariant,
  OtpInputProps,
  InputDensity,
  InputDirection,
  SlideGroupDirection,
  SlideGroupShowArrows
} from './components/types'
export type { InputValidationProps } from './composables/useInputValidation'
export type { CheckboxState } from '@vuetique/core'
export type { ListDensity, ListLines } from '@vuetique/core'
export type { MenuLocationStrategy, MenuPlacement } from './components/types'
export { default as VtNavigationDrawer } from './components/VtNavigationDrawer.vue'
export { default as VtBreadcrumbs } from './components/VtBreadcrumbs.vue'
export { default as VtOverlay } from './components/VtOverlay.vue'
export { default as VtColorPicker } from './components/VtColorPicker.vue'
export { default as VtDatePicker } from './components/VtDatePicker.vue'
export { default as VtTimePicker } from './components/VtTimePicker.vue'
export { default as VtDateInput } from './components/VtDateInput.vue'
export { default as VtPagination } from './components/VtPagination.vue'
export { default as VtCarousel } from './components/VtCarousel.vue'
export { default as VtCarouselItem } from './components/VtCarouselItem.vue'
export { default as VtTabs } from './components/VtTabs.vue'
export { default as VtTab } from './components/VtTab.vue'
export { default as VtWindow } from './components/VtWindow.vue'
export { default as VtWindowItem } from './components/VtWindowItem.vue'
export { default as VtDataTable } from './components/VtDataTable.vue'
export { default as VtDataTableServer } from './components/VtDataTableServer.vue'
