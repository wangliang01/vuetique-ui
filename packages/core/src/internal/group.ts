import {
  computed,
  inject,
  onBeforeUnmount,
  onMounted,
  provide,
  type ComputedRef,
  type InjectionKey,
  type Ref
} from 'vue'
import { useCollection, type CollectionItem } from './Collection'
import { useControllableState } from './useControllableState'
import { useVtId } from './useId'

/**
 * 分组选择状态（对标 Vuetify 3.6.13 composables/group.mjs）。
 *
 * VtBtnToggle 与 VtSlideGroup 共用：单选 / 多选、mandatory（true 禁止取消最后一项，
 * 'force' 挂载时自动选第一项可用项）、max 上限、未传 value 时以注册顺序索引兜底。
 */
export interface GroupProps {
  /** 受控值（v-model）。不传则为非受控 */
  modelValue?: unknown
  /** 非受控初始值 */
  defaultValue?: unknown
  multiple?: boolean
  mandatory?: boolean | 'force'
  max?: number
  selectedClass?: string
  disabled?: boolean
}

export interface GroupItemProps {
  value?: unknown
  disabled?: boolean
  selectedClass?: string
}

/** 注册到分组里的项：额外保存原始 value（值可以是任意类型，不只是 string） */
export interface GroupItem extends CollectionItem {
  getRawValue: () => unknown
}

export interface GroupContext {
  items: Readonly<Ref<GroupItem[]>>
  selectedIds: ComputedRef<string[]>
  selectedValues: ComputedRef<unknown[]>
  disabled: ComputedRef<boolean>
  selectedClass: ComputedRef<string | undefined>
  isSelected: (id: string) => boolean
  select: (id: string, value?: boolean) => void
  register: (item: GroupItem) => () => void
  next: () => void
  prev: () => void
  step: (offset: number) => void
}

export interface GroupItemHandle {
  id: string
  group: GroupContext
  isSelected: ComputedRef<boolean>
  isFirst: ComputedRef<boolean>
  isLast: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  selectedClass: ComputedRef<string | undefined>
  value: ComputedRef<unknown>
  select: (value?: boolean) => void
  toggle: () => void
}

function wrapInArray(value: unknown): unknown[] {
  if (value == null) return []
  return Array.isArray(value) ? value : [value]
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  if (Array.isArray(a) || Array.isArray(b)) {
    return (
      Array.isArray(a) &&
      Array.isArray(b) &&
      a.length === b.length &&
      a.every((item, index) => deepEqual(item, b[index]))
    )
  }
  const keysA = Object.keys(a as Record<string, unknown>)
  const keysB = Object.keys(b as Record<string, unknown>)
  return (
    keysA.length === keysB.length &&
    keysA.every((key) =>
      deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])
    )
  )
}

/** 与 Vuetify 一致：未传 value 的项用它在组内的索引作为值 */
function resolveItemValue(item: GroupItem, index: number): unknown {
  const raw = item.getRawValue()
  return raw == null ? index : raw
}

function getIds(items: GroupItem[], values: unknown[]): string[] {
  const ids: string[] = []
  for (const value of values) {
    const matched = items.findIndex((item, index) =>
      deepEqual(value, resolveItemValue(item, index))
    )
    if (matched >= 0) {
      ids.push(items[matched].id)
      continue
    }
    // 与 Vuetify 的 items[value] 索引兜底一致
    if (typeof value === 'number' || (typeof value === 'string' && /^\d+$/.test(value))) {
      const byIndex = items[Number(value)]
      if (byIndex) ids.push(byIndex.id)
    }
  }
  return ids
}

function getValues(items: GroupItem[], ids: string[]): unknown[] {
  const values: unknown[] = []
  for (const id of ids) {
    const index = items.findIndex((item) => item.id === id)
    if (index >= 0) values.push(resolveItemValue(items[index], index))
  }
  return values
}

export function useGroup(
  props: GroupProps,
  key: InjectionKey<GroupContext>,
  onChange?: (value: unknown) => void
): GroupContext {
  const collection = useCollection<GroupItem>()
  const [model, setModel] = useControllableState<unknown>({
    prop: () => props.modelValue,
    defaultProp: props.defaultValue,
    onChange
  })

  const selectedIds = computed(() => getIds(collection.items.value, wrapInArray(model.value)))
  const selectedValues = computed(() => getValues(collection.items.value, selectedIds.value))
  const disabled = computed(() => Boolean(props.disabled))
  const selectedClass = computed(() => props.selectedClass)

  function isSelected(id: string): boolean {
    return selectedIds.value.includes(id)
  }

  function commit(ids: string[]) {
    const values = getValues(collection.items.value, ids)
    setModel(props.multiple ? values : values[0])
  }

  function select(id: string, value?: boolean) {
    if (disabled.value) return
    const items = collection.items.value
    const item = items.find((current) => current.id === id)
    if (value && item?.getDisabled()) return

    if (props.multiple) {
      const ids = selectedIds.value.slice()
      const index = ids.indexOf(id)
      const isCurrentSelected = index >= 0
      const next = value ?? !isCurrentSelected

      // mandatory 时不能移除最后一项；超过 max 时不再添加
      if (isCurrentSelected && props.mandatory && ids.length <= 1) return
      if (!isCurrentSelected && props.max != null && ids.length + 1 > props.max) return

      if (index < 0 && next) ids.push(id)
      else if (index >= 0 && !next) ids.splice(index, 1)
      commit(ids)
    } else {
      const isCurrentSelected = selectedIds.value.includes(id)
      if (props.mandatory && isCurrentSelected) return
      commit((value ?? !isCurrentSelected) ? [id] : [])
    }
  }

  function step(offset: number) {
    if (props.multiple) {
      console.warn('[vuetique] 分组开启 multiple 时不支持 next / prev / step')
    }
    const items = collection.items.value
    if (!items.length) return
    if (!selectedIds.value.length) {
      const first = items.find((item) => !item.getDisabled())
      if (first) commit([first.id])
      return
    }
    const currentId = selectedIds.value[0]
    let currentIndex = items.findIndex((item) => item.id === currentId)
    if (currentIndex < 0) currentIndex = 0
    let newIndex = currentIndex
    for (let count = 0; count < items.length; count++) {
      newIndex = (newIndex + offset) % items.length
      if (newIndex < 0) newIndex += items.length
      if (!items[newIndex].getDisabled()) {
        commit([items[newIndex].id])
        return
      }
    }
  }

  function forceMandatoryValue() {
    if (props.mandatory !== 'force' || selectedIds.value.length) return
    const item = collection.items.value.find((current) => !current.getDisabled())
    if (item) commit([item.id])
  }

  let unmounted = false
  onBeforeUnmount(() => {
    unmounted = true
  })
  onMounted(forceMandatoryValue)

  function register(item: GroupItem): () => void {
    const remove = collection.register(item)
    return () => {
      remove()
      if (!unmounted) forceMandatoryValue()
    }
  }

  const context: GroupContext = {
    items: collection.items,
    selectedIds,
    selectedValues,
    disabled,
    selectedClass,
    isSelected,
    select,
    register,
    next: () => step(1),
    prev: () => step(-1),
    step
  }

  provide(key, context)
  return context
}

/**
 * 组内项向分组注册自己；required=false 时不在组内返回 undefined
 * （VtBtn 独立使用与在 VtBtnToggle 内使用共用同一组件）。
 */
export function useGroupItem(
  props: GroupItemProps,
  key: InjectionKey<GroupContext>,
  required?: true
): GroupItemHandle
export function useGroupItem(
  props: GroupItemProps,
  key: InjectionKey<GroupContext>,
  required: false
): GroupItemHandle | undefined
export function useGroupItem(
  props: GroupItemProps,
  key: InjectionKey<GroupContext>,
  required = true
): GroupItemHandle | undefined {
  const injected = inject(key, null)
  if (!injected) {
    if (!required) return undefined
    throw new Error(
      '[vuetique] useGroupItem 必须在分组组件（BtnToggleRoot / SlideGroupRoot）内部使用'
    )
  }
  const group: GroupContext = injected

  const id = useVtId('vt-group-item')
  const item: GroupItem = {
    id,
    getValue: () => (props.value == null ? '' : String(props.value)),
    getRawValue: () => props.value,
    getTextValue: () => (props.value == null ? '' : String(props.value)),
    getDisabled: () => Boolean(props.disabled) || group.disabled.value,
    getElement: () => null
  }
  const unregister = group.register(item)
  onBeforeUnmount(unregister)

  const isSelected = computed(() => group.isSelected(id))
  const disabled = computed(() => Boolean(props.disabled) || group.disabled.value)
  const isFirst = computed(() => group.items.value[0]?.id === id)
  const isLast = computed(() => {
    const items = group.items.value
    return items.length > 0 && items[items.length - 1]?.id === id
  })
  const value = computed(() => {
    const index = group.items.value.findIndex((current) => current.id === id)
    return props.value ?? (index >= 0 ? index : undefined)
  })
  const selectedClass = computed(() => {
    if (!isSelected.value) return undefined
    const classes = [group.selectedClass.value, props.selectedClass].filter(Boolean)
    return classes.length ? classes.join(' ') : undefined
  })

  function select(value?: boolean) {
    group.select(id, value)
  }

  function toggle() {
    group.select(id, !isSelected.value)
  }

  return { id, group, isSelected, isFirst, isLast, disabled, selectedClass, value, select, toggle }
}
