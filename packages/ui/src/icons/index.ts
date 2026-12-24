/**
 * VtIcon 的离线图标存储。
 *
 * - 内置 preset.json：从 @iconify-json/{tabler,mdi,fa} 裁剪的离线子集（见 scripts/build-icons.mjs），
 *   随库内联并在模块加载时同步注册到 @iconify/vue/offline 的 storage，运行时零网络请求。
 * - registerIconifyCollection：按需把完整的 @iconify-json/* 集合注册进来（图标名以「集合前缀-图标名」存储）。
 */
import { addCollection } from '@iconify/vue/offline'
import type { IconifyJSON } from '@iconify/vue/offline'
import preset from './preset.json'

export { defaultIcons, type DefaultIconName } from './defaults'

let presetRegistered = false

/** 注册内置离线图标集（幂等）；VtIcon 在模块加载与 setup 时都会确保已执行。 */
export function registerPresetIcons(): void {
  if (presetRegistered) return
  presetRegistered = true
  addCollection(preset as IconifyJSON, '')
}

registerPresetIcons()

/**
 * 把 @iconify-json/* 集合注册为 VtIcon 可用的离线图标。
 * 例如注册 @iconify-json/tabler 后，`tabler-home` / `tabler:home` 都可用。
 */
export function registerIconifyCollection(
  collection: IconifyJSON,
  prefix: string | undefined = collection.prefix
): void {
  if (!prefix) return
  const icons: IconifyJSON['icons'] = {}
  for (const [name, icon] of Object.entries(collection.icons)) {
    icons[`${prefix}-${name}`] = icon
  }
  const aliases: NonNullable<IconifyJSON['aliases']> = {}
  for (const [name, alias] of Object.entries(collection.aliases ?? {})) {
    aliases[`${prefix}-${name}`] = { ...alias, parent: `${prefix}-${alias.parent}` }
  }
  addCollection({ ...collection, prefix, icons, aliases }, '')
}
