<script setup lang="ts">
/**
 * SelectRoot —— 无头 Select（0 行视觉 CSS）
 *
 * 实现的是 WAI-ARIA APG 的「Select-Only Combobox」模式：DOM 焦点始终留在 trigger 上，
 * 通过 aria-activedescendant 把视觉焦点指向高亮选项。负责：
 *   - 选中值 / 展开状态（都支持受控 + 非受控）
 *   - 选项集合（Collection：DOM 顺序、重复 value 安全、disabled 实时生效）
 *   - 键盘：方向键 / Home / End / Enter / Space / Tab / 可打印字符 typeahead
 *   - 表单集成（name → 隐藏 input）
 * 关闭逻辑（点外 / Esc）由 SelectContent 里的 useDismissableLayer 负责。
 */
import { computed, provide, ref, toRef, watch } from 'vue'
import { useCollection, type CollectionItem } from '../../internal/Collection'
import { useVtId } from '../../internal/useId'
import { useControllableState } from '../../internal/useControllableState'
import { SelectKey, type SelectContext } from './context'

defineOptions({ name: 'SelectRoot', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控选中值（v-model）。不传则用 defaultValue 进入非受控模式 */
    modelValue?: string | string[]
    /** 非受控模式的初始值 */
    defaultValue?: string | string[]
    /** 多选：选中值使用 string[]，选择项时切换对应值 */
    multiple?: boolean
    /** 覆盖触发器 id（例如关联 VtFormField label） */
    triggerId?: string
    /** 受控展开状态（v-model:open）。不传则非受控 */
    open?: boolean
    /** 非受控模式的初始展开状态 */
    defaultOpen?: boolean
    disabled?: boolean
    /** 表单字段名；传入后渲染隐藏 input，随原生表单一起提交 */
    name?: string
    required?: boolean
  }>(),
  {
    // 显式 undefined：避免 Vue Boolean prop 把未传的 open 转成 false，误判为「受控关闭」
    open: undefined,
    defaultValue: undefined,
    multiple: false,
    triggerId: undefined,
    defaultOpen: false,
    disabled: false,
    required: false
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string | string[]]
  'update:open': [open: boolean]
}>()

const [value, setValue] = useControllableState<string | string[]>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue ?? (props.multiple ? [] : ''),
  onChange: (next) => emit('update:modelValue', next)
})

const [isOpen, setOpen] = useControllableState<boolean>({
  prop: () => props.open,
  defaultProp: props.defaultOpen,
  onChange: (next) => emit('update:open', next)
})

const collection = useCollection()
const highlightedId = ref<string | null>(null)
const triggerEl = ref<HTMLElement | null>(null)
const generatedTriggerId = useVtId('vt-select-trigger')
const triggerId = computed(() => props.triggerId ?? generatedTriggerId)
const contentId = useVtId('vt-select-content')

/* ---------- 高亮（视觉焦点）初始化 ---------- */

let typeaheadBuffer = ''
let typeaheadAt = 0
// 关闭状态下输入字符时，选项尚未挂载：先记下查询，等选项注册后应用
let pendingTypeahead: string | null = null

function scrollTo(item: CollectionItem | undefined) {
  item?.getElement()?.scrollIntoView?.({ block: 'nearest' })
}

function findSelectedOrFirst(): CollectionItem | undefined {
  const items = collection.items.value
  const selectedValues = Array.isArray(value.value) ? value.value : [value.value]
  return (
    items.find((item) => !item.getDisabled() && selectedValues.includes(item.getValue())) ??
    items.find((item) => !item.getDisabled())
  )
}

function ensureHighlight() {
  if (!isOpen.value) return
  const items = collection.items.value
  // 已有一个仍然存在的有效高亮 → 保持不动（鼠标划过的项不会被抢走）
  if (highlightedId.value && items.some((item) => item.id === highlightedId.value)) return

  if (pendingTypeahead) {
    // 刚打开时选项可能还没注册完（Portal 内的 SelectItem 异步挂载），
    // 保留 pendingTypeahead，等 items 注册触发的 watch 再次进入这里
    if (items.length === 0) return
    const query = pendingTypeahead
    pendingTypeahead = null
    const match = items.find(
      (item) => !item.getDisabled() && item.getTextValue().toLowerCase().startsWith(query)
    )
    if (match) {
      highlightedId.value = match.id
      scrollTo(match)
      return
    }
  }

  const target = findSelectedOrFirst()
  highlightedId.value = target?.id ?? null
}

// flush: 'post' —— 等 select-content 挂载、各 SelectItem 在 onMounted 里注册完成后再定位高亮
watch(
  isOpen,
  (open) => {
    if (!open) {
      highlightedId.value = null
      pendingTypeahead = null
      return
    }
    ensureHighlight()
  },
  { flush: 'post' }
)

watch(
  () => collection.items.value,
  () => {
    if (isOpen.value) ensureHighlight()
  },
  { flush: 'post' }
)

/* ---------- 开关与选择 ---------- */

function openMenu() {
  if (props.disabled) return
  setOpen(true)
}

function closeMenu() {
  setOpen(false)
}

function toggleMenu() {
  if (props.disabled) return
  setOpen(!isOpen.value)
}

function setHighlighted(id: string | null) {
  highlightedId.value = id
}

function selectValue(next: string) {
  if (props.multiple) {
    const selected = Array.isArray(value.value) ? value.value : []
    setValue(
      selected.includes(next) ? selected.filter((item) => item !== next) : [...selected, next]
    )
    return
  }
  setValue(next)
  setOpen(false)
  highlightedId.value = null
}

function selectHighlighted() {
  const item = collection.find(highlightedId.value)
  if (item && !item.getDisabled()) selectValue(item.getValue())
}

/* ---------- 键盘导航 ---------- */

function navigate(direction: 'next' | 'prev' | 'first' | 'last') {
  if (props.disabled) return
  if (!isOpen.value) {
    setOpen(true)
    return
  }
  const items = collection.items.value
  if (items.length === 0) return

  let target: CollectionItem | undefined

  if (direction === 'first') {
    target = items.find((item) => !item.getDisabled())
  } else if (direction === 'last') {
    for (let i = items.length - 1; i >= 0; i--) {
      if (!items[i].getDisabled()) {
        target = items[i]
        break
      }
    }
  } else {
    const step = direction === 'next' ? 1 : -1
    const current = items.findIndex((item) => item.id === highlightedId.value)
    let index = current
    if (current < 0) index = step === 1 ? -1 : 0
    for (let i = 0; i < items.length; i++) {
      index = (index + step + items.length) % items.length
      if (!items[index].getDisabled()) {
        target = items[index]
        break
      }
    }
  }

  if (target) {
    highlightedId.value = target.id
    scrollTo(target)
  }
}

function typeahead(char: string) {
  if (props.disabled) return
  const now = Date.now()
  const lower = char.toLowerCase()

  if (!isOpen.value) {
    // 关闭状态输入：无视上一次菜单遗留的缓冲，从这个字符重新开始
    typeaheadBuffer = lower
    typeaheadAt = now
    pendingTypeahead = typeaheadBuffer
    setOpen(true)
    return
  }

  if (now - typeaheadAt > 1000) typeaheadBuffer = ''
  typeaheadAt = now
  typeaheadBuffer += lower

  const items = collection.items.value
  let match = items.find(
    (item) => !item.getDisabled() && item.getTextValue().toLowerCase().startsWith(typeaheadBuffer)
  )
  if (!match && typeaheadBuffer.length > 1) {
    // 连续输入没有命中时，退化成单字符重新匹配（APG typeahead 约定）
    typeaheadBuffer = char.toLowerCase()
    match = items.find(
      (item) => !item.getDisabled() && item.getTextValue().toLowerCase().startsWith(typeaheadBuffer)
    )
  }
  pendingTypeahead = null
  if (match) {
    highlightedId.value = match.id
    scrollTo(match)
  }
}

function handleTriggerKeydown(event: KeyboardEvent) {
  if (props.disabled) return

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      if (isOpen.value) navigate('next')
      else setOpen(true)
      break
    case 'ArrowUp':
      event.preventDefault()
      if (isOpen.value) navigate('prev')
      else setOpen(true)
      break
    case 'Home':
      if (isOpen.value) {
        event.preventDefault()
        navigate('first')
      }
      break
    case 'End':
      if (isOpen.value) {
        event.preventDefault()
        navigate('last')
      }
      break
    case 'Enter':
      event.preventDefault()
      if (isOpen.value) selectHighlighted()
      else setOpen(true)
      break
    case ' ':
      event.preventDefault()
      if (isOpen.value) selectHighlighted()
      else setOpen(true)
      break
    case 'Tab':
      // 不拦截 Tab：让焦点正常离开，同时收起下拉
      if (isOpen.value) setOpen(false)
      break
    case 'Escape':
      // 统一交给 DismissableLayer（document 级），这里不重复处理
      break
    default:
      if (
        !props.multiple &&
        event.key.length === 1 &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault()
        typeahead(event.key)
      }
  }
}

function focusTrigger() {
  triggerEl.value?.focus()
}

function setTriggerEl(el: HTMLElement | null) {
  triggerEl.value = el
}

const context: SelectContext = {
  value,
  multiple: toRef(props, 'multiple'),
  triggerId,
  isOpen,
  disabled: toRef(props, 'disabled'),
  required: toRef(props, 'required'),
  highlightedId,
  collection,
  contentId,
  triggerEl,
  setTriggerEl,
  openMenu,
  closeMenu,
  toggleMenu,
  selectValue,
  selectHighlighted,
  navigate,
  setHighlighted,
  handleTriggerKeydown,
  focusTrigger
}

provide(SelectKey, context)
// 把上下文暴露给「外壳级」组件（如 VtAutocomplete）：它们不是 SelectRoot 的后代，
// 但需要复用内核的选项集合、高亮与键盘导航能力。
defineExpose({ context })
const formValues = computed(() =>
  props.multiple ? (Array.isArray(value.value) ? value.value : []) : [value.value]
)
</script>

<template>
  <div
    v-bind="$attrs"
    data-vt-part="select-root"
    :data-state="isOpen ? 'open' : 'closed'"
    :data-disabled="disabled ? '' : undefined"
  >
    <slot :open="isOpen" :value="value" :disabled="disabled" />
    <!-- 表单集成：多选以重复 name 的隐藏 input 提交 -->
    <template v-if="name">
      <input
        v-for="(formValue, index) in formValues"
        :key="index"
        type="hidden"
        :name="name"
        :value="formValue"
      />
    </template>
  </div>
</template>
