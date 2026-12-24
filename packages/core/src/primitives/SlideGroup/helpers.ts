/**
 * 滚动位置计算（对齐 Vuetify 3.6.13 VSlideGroup/helpers.mjs）。
 * 纯 DOM 几何计算，不依赖 Vue，方便单测。
 */
export interface UpdatedTargetOptions {
  selectedElement: HTMLElement
  containerElement: HTMLElement
  isRtl: boolean
  isHorizontal: boolean
}

export interface CenteredTargetOptions {
  selectedElement: HTMLElement
  containerElement: HTMLElement
  isHorizontal: boolean
}

export function getScrollSize(isHorizontal: boolean, element: HTMLElement | null): number {
  const key = isHorizontal ? 'scrollWidth' : 'scrollHeight'
  return element?.[key] || 0
}

export function getClientSize(isHorizontal: boolean, element: HTMLElement | null): number {
  const key = isHorizontal ? 'clientWidth' : 'clientHeight'
  return element?.[key] || 0
}

export function getScrollPosition(
  isHorizontal: boolean,
  rtl: boolean,
  element: HTMLElement | null
): number {
  if (!element) return 0
  const { scrollLeft, offsetWidth, scrollWidth } = element
  if (isHorizontal) {
    return rtl ? scrollWidth - offsetWidth + scrollLeft : scrollLeft
  }
  return element.scrollTop
}

export function getOffsetSize(isHorizontal: boolean, element: HTMLElement | null): number {
  const key = isHorizontal ? 'offsetWidth' : 'offsetHeight'
  return element?.[key] || 0
}

export function getOffsetPosition(isHorizontal: boolean, element: HTMLElement | null): number {
  const key = isHorizontal ? 'offsetLeft' : 'offsetTop'
  return element?.[key] || 0
}

/** 让选中元素刚好进入视口，并多留 40% 元素宽度作缓冲 */
export function calculateUpdatedTarget({
  selectedElement,
  containerElement,
  isRtl,
  isHorizontal
}: UpdatedTargetOptions): number {
  const containerSize = getOffsetSize(isHorizontal, containerElement)
  const scrollPosition = getScrollPosition(isHorizontal, isRtl, containerElement)
  const childrenSize = getOffsetSize(isHorizontal, selectedElement)
  const childrenStartPosition = getOffsetPosition(isHorizontal, selectedElement)
  const additionalOffset = childrenSize * 0.4
  if (scrollPosition > childrenStartPosition) {
    return childrenStartPosition - additionalOffset
  }
  if (scrollPosition + containerSize < childrenStartPosition + childrenSize) {
    return childrenStartPosition - containerSize + childrenSize + additionalOffset
  }
  return scrollPosition
}

/** 把选中元素滚到容器中间（centerActive） */
export function calculateCenteredTarget({
  selectedElement,
  containerElement,
  isHorizontal
}: CenteredTargetOptions): number {
  const containerOffsetSize = getOffsetSize(isHorizontal, containerElement)
  const childrenOffsetPosition = getOffsetPosition(isHorizontal, selectedElement)
  const childrenOffsetSize = getOffsetSize(isHorizontal, selectedElement)
  return childrenOffsetPosition - containerOffsetSize / 2 + childrenOffsetSize / 2
}
