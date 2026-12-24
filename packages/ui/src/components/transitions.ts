/**
 * 过渡组件 —— 对齐 Vuetify 3.6.13（lib/components/transitions）。
 *
 *   VtFadeTransition          ← VFadeTransition           CSS 过渡
 *   VtSlideXReverseTransition ← VSlideXReverseTransition  CSS 过渡
 *   VtScaleTransition         ← VScaleTransition          CSS 过渡
 *   VtExpandTransition        ← VExpandTransition         JS 钩子 + 高度过渡
 *
 * 单元素用 Transition，group 时用 TransitionGroup；未声明的属性（appear、duration、tag 等）
 * 按 Vue 的 attrs 继承透传给内层过渡组件。类名与时长在 styles/transitions.css。
 */
import { defineComponent, h, Transition, TransitionGroup, type Component } from 'vue'

interface CssTransitionElement extends HTMLElement {
  _transitionInitialStyles?: {
    position: string
    top: string
    left: string
    width: string
    height: string
  }
}

const transitionProps = {
  /** 关闭过渡：不输出类名，也不挂载钩子 */
  disabled: Boolean,
  /** 使用 TransitionGroup 渲染多个子元素 */
  group: Boolean,
  /** 离场时立即 display: none（Vuetify hideOnLeave） */
  hideOnLeave: Boolean,
  /** 离场时改为绝对定位，避免兄弟元素位移 */
  leaveAbsolute: Boolean,
  /** 过渡模式；group 时不生效 */
  mode: String,
  /** transform-origin；入场前写入内联样式 */
  origin: String
}

function createCssTransition(componentName: string, cssName: string) {
  return defineComponent({
    name: componentName,
    props: { ...transitionProps },
    setup(props, { slots }) {
      const functions = {
        onBeforeEnter(el: CssTransitionElement) {
          if (props.origin) {
            el.style.transformOrigin = props.origin
          }
        },
        onLeave(el: CssTransitionElement) {
          if (props.leaveAbsolute) {
            const { offsetTop, offsetLeft, offsetWidth, offsetHeight } = el
            el._transitionInitialStyles = {
              position: el.style.position,
              top: el.style.top,
              left: el.style.left,
              width: el.style.width,
              height: el.style.height
            }
            el.style.position = 'absolute'
            el.style.top = `${offsetTop}px`
            el.style.left = `${offsetLeft}px`
            el.style.width = `${offsetWidth}px`
            el.style.height = `${offsetHeight}px`
          }
          if (props.hideOnLeave) {
            el.style.setProperty('display', 'none', 'important')
          }
        },
        onAfterLeave(el: CssTransitionElement) {
          if (props.leaveAbsolute && el._transitionInitialStyles) {
            const { position, top, left, width, height } = el._transitionInitialStyles
            delete el._transitionInitialStyles
            el.style.position = position || ''
            el.style.top = top || ''
            el.style.left = left || ''
            el.style.width = width || ''
            el.style.height = height || ''
          }
        }
      }

      return () => {
        const tag: Component = props.group ? TransitionGroup : Transition
        return h(
          tag,
          {
            name: props.disabled ? '' : cssName,
            css: !props.disabled,
            ...(props.group ? {} : { mode: props.mode }),
            ...(props.disabled ? {} : functions)
          },
          slots.default
        )
      }
    }
  })
}

export const VtFadeTransition = createCssTransition('VtFadeTransition', 'vt-fade-transition')
export const VtSlideXReverseTransition = createCssTransition(
  'VtSlideXReverseTransition',
  'vt-slide-x-reverse-transition'
)
export const VtScaleTransition = createCssTransition('VtScaleTransition', 'vt-scale-transition')

interface ExpandElement extends HTMLElement {
  _initialStyle?: {
    transition: string
    overflow: string
    height: string
  }
}

function resetExpandStyles(el: ExpandElement): void {
  const initial = el._initialStyle
  if (!initial) return
  el.style.overflow = initial.overflow
  if (initial.height != null) el.style.height = initial.height
  delete el._initialStyle
}

/** Vuetify ExpandTransitionGenerator()：滚动高度展开 / 收起，transition 由 CSS 类提供 */
const expandHooks = {
  onBeforeEnter(el: ExpandElement) {
    el._initialStyle = {
      transition: el.style.transition,
      overflow: el.style.overflow,
      height: el.style.height
    }
  },
  onEnter(el: ExpandElement) {
    const initial = el._initialStyle
    el.style.setProperty('transition', 'none', 'important')
    // 收起外边距时避免内容溢出被看到
    el.style.overflow = 'hidden'
    const offset = `${el.offsetHeight}px`
    el.style.height = '0'
    void el.offsetHeight // force reflow
    el.style.transition = initial?.transition ?? ''
    requestAnimationFrame(() => {
      el.style.height = offset
    })
  },
  onAfterEnter: resetExpandStyles,
  onEnterCancelled: resetExpandStyles,
  onLeave(el: ExpandElement) {
    el._initialStyle = {
      transition: '',
      overflow: el.style.overflow,
      height: el.style.height
    }
    el.style.overflow = 'hidden'
    el.style.height = `${el.offsetHeight}px`
    void el.offsetHeight // force reflow
    requestAnimationFrame(() => {
      el.style.height = '0'
    })
  },
  onAfterLeave: resetExpandStyles,
  onLeaveCancelled: resetExpandStyles
}

function createJavascriptTransition(
  componentName: string,
  cssName: string,
  functions: Record<string, (el: ExpandElement) => void>,
  mode = 'in-out'
) {
  return defineComponent({
    name: componentName,
    props: {
      mode: { type: String, default: mode },
      disabled: Boolean,
      group: Boolean
    },
    setup(props, { slots }) {
      const tag: Component = props.group ? TransitionGroup : Transition
      return () =>
        h(
          tag,
          {
            name: props.disabled ? '' : cssName,
            css: !props.disabled,
            // Vuetify 3.6.13 未把 mode 传给 Transition（vuejs/core#3104），保持原版行为
            ...(props.disabled ? {} : functions)
          },
          slots.default
        )
    }
  })
}

export const VtExpandTransition = createJavascriptTransition(
  'VtExpandTransition',
  'vt-expand-transition',
  expandHooks
)
