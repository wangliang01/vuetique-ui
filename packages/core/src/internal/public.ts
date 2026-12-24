/** 共享底座里对外公开、可供第三方组件 / 皮肤复用的部分 */
export { default as Primitive } from './Primitive.vue'
export { default as Portal } from './Portal.vue'
export { useControllableState, type UseControllableStateOptions } from './useControllableState'
export { useVtId } from './useId'
export {
  useDismissableLayer,
  type DismissableLayerOptions,
  type DismissReason
} from './useDismissableLayer'
export { useCollection, type Collection, type CollectionItem } from './Collection'
export {
  useGroup,
  useGroupItem,
  type GroupProps,
  type GroupItemProps,
  type GroupItem,
  type GroupContext,
  type GroupItemHandle
} from './group'
export { FOCUSABLE_SELECTOR, getFocusableElements } from './focus'
export { lockScroll } from './scrollLock'
export { provideFormField, useFormField, FORM_FIELD_KEY, type FormFieldContext } from './formField'
