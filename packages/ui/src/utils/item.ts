/**
 * 选项字段解析：按 itemTitle / itemValue 从原始 item 中取标题与值。
 *
 * VtSelect、VtAutocomplete、VtCombobox 共用同一套语义：
 *   - 字符串字段名：支持 'a.b' 路径
 *   - 字符串数组：等价于路径数组
 *   - 函数：直接返回计算结果
 */

/** 从 item 中按字段名取值（字段名可以是 'a.b' 路径、路径数组或取值函数） */
export function getProperty(
  item: unknown,
  fieldName: string | string[] | ((item: unknown) => unknown)
): unknown {
  if (typeof fieldName === 'function') return fieldName(item)
  const path = Array.isArray(fieldName) ? fieldName : fieldName.split('.')
  let value = item
  for (const key of path) {
    if (value == null || (typeof value !== 'object' && typeof value !== 'string')) return undefined
    value = (value as Record<string, unknown>)[key]
  }
  return value
}
