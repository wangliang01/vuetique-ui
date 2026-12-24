/**
 * 生成 VtIcon 的离线图标集。
 *
 * 为什么需要脚本：@iconify-json 的三个集合合计约 5.3 MB（未压缩），全部内联会让
 * 组件库体积失控；而 管理后台模板实际只用到其中四百多个。这里按「组件内部默认图标 +
 * 文档 demo + 管理后台模板源码」裁剪，生成 src/icons/preset.json，构建时随库内联。
 *
 * 运行时由 @iconify/vue/offline 同步注册，不发网络请求；未收录的图标可通过
 * registerIconifyCollection() 注册对应 @iconify-json 集合。
 *
 * 用法：npm run build:icons -w @vuetique/ui
 */
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getIcons } from '@iconify/utils'

const require = createRequire(import.meta.url)
const scriptDir = dirname(fileURLToPath(import.meta.url))
const skinDir = resolve(scriptDir, '..')
const repoRoot = resolve(skinDir, '../..')
const outputFile = join(skinDir, 'src/icons/preset.json')

/** 组件内部默认图标与票据示例；即使模板源码里暂时用不到也始终保留。 */
const REQUIRED_ICONS = [
  // 组件内部默认图标（对齐 默认主题对 Vuetify 的 icons / defaults 覆盖）
  'tabler-check',
  'tabler-x',
  'tabler-minus',
  'tabler-plus',
  'tabler-circle',
  'tabler-circle-check',
  'tabler-circle-x',
  'tabler-circle-x-filled',
  'tabler-alert-circle',
  'tabler-alert-triangle',
  'tabler-info-circle',
  'tabler-chevron-down',
  'tabler-chevron-up',
  'tabler-chevron-left',
  'tabler-chevron-right',
  'tabler-chevrons-left',
  'tabler-chevrons-right',
  'tabler-caret-down',
  'tabler-arrow-up',
  'tabler-arrow-down',
  'tabler-arrow-left',
  'tabler-arrow-right',
  'tabler-refresh',
  'tabler-menu-2',
  'tabler-dots-vertical',
  'tabler-star',
  'tabler-star-filled',
  'tabler-star-half-filled',
  'tabler-player-skip-back',
  'tabler-player-skip-forward',
  'tabler-arrows-move-vertical',
  'tabler-paperclip',
  'tabler-pencil',
  'tabler-calendar',
  'mdi-checkbox-blank-outline',
  'mdi-checkbox-marked',
  'mdi-minus-box',
  'mdi-radiobox-blank',
  'mdi-radiobox-marked',
  'mdi-account',
  'mdi-github',
  // 票据示例与常用图标
  'tabler-home',
  'tabler-mail',
  'tabler-user',
  'tabler-search',
  'tabler-settings',
  'tabler-bell',
  'tabler-heart',
  'tabler-shopping-cart',
  'tabler-lock',
  'tabler-eye',
  'tabler-trash',
  'tabler-edit',
  'tabler-clock',
  'tabler-folder',
  'tabler-help',
  'tabler-link',
  'tabler-upload',
  'tabler-cloud-upload',
  'tabler-device-mobile',
  'tabler-brand-vue',
  'fa-circle',
  'fa-user',
  'fa-heart',
  'fa-star',
  'fa-check'
]

const SCAN_ROOTS = [join(repoRoot, 'apps/docs/demos'), join(skinDir, 'src')]
const SCAN_EXTS = new Set(['.vue', '.js', '.ts', '.mjs', '.md'])
const ICON_NAME = /\b((?:tabler|mdi|fa)-[a-z0-9]+(?:-[a-z0-9]+)*)\b/g

function walk(dir) {
  const files = []
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist' || entry.startsWith('.')) continue
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) files.push(...walk(path))
    else if (SCAN_EXTS.has(extname(entry))) files.push(path)
  }
  return files
}

const scanned = new Set()
for (const root of SCAN_ROOTS) {
  for (const file of walk(root)) {
    const content = readFileSync(file, 'utf8')
    for (const match of content.matchAll(ICON_NAME)) scanned.add(match[1])
  }
}

const sets = {}
for (const prefix of ['tabler', 'mdi', 'fa']) {
  sets[prefix] = JSON.parse(
    readFileSync(require.resolve(`@iconify-json/${prefix}/icons.json`), 'utf8')
  )
}

function hasIcon(set, name) {
  return Boolean(set.icons[name] || (set.aliases && set.aliases[name]))
}

function splitName(name) {
  const index = name.indexOf('-')
  return [name.slice(0, index), name.slice(index + 1)]
}

const requested = { tabler: new Set(), mdi: new Set(), fa: new Set() }
const missingRequired = []
for (const name of new Set([...REQUIRED_ICONS, ...scanned])) {
  const [prefix, iconName] = splitName(name)
  const set = sets[prefix]
  if (!set) continue
  if (!hasIcon(set, iconName)) {
    if (REQUIRED_ICONS.includes(name)) missingRequired.push(name)
    continue
  }
  requested[prefix].add(iconName)
}
if (missingRequired.length > 0) {
  throw new Error(`Required icons missing: ${missingRequired.join(', ')}`)
}

const output = { prefix: 'vt', width: 24, height: 24, icons: {}, aliases: {} }
for (const prefix of Object.keys(requested)) {
  const set = sets[prefix]
  const subset = getIcons(set, [...requested[prefix]].sort())
  if (!subset) throw new Error(`getIcons failed for ${prefix}`)
  const setWidth = set.width ?? 16
  const setHeight = set.height ?? 16
  for (const [name, icon] of Object.entries(subset.icons)) {
    // 默认主题的 build-icons.js 把所有 tabler 描边 2 改成 1.5，保持一致。
    const body =
      prefix === 'tabler' ? icon.body.replace(/stroke-width="2"/g, 'stroke-width="1.5"') : icon.body
    output.icons[`${prefix}-${name}`] = {
      ...icon,
      body,
      width: icon.width ?? setWidth,
      height: icon.height ?? setHeight
    }
  }
  for (const [name, alias] of Object.entries(subset.aliases ?? {})) {
    output.aliases[`${prefix}-${name}`] = {
      ...alias,
      parent: `${prefix}-${alias.parent}`,
      width: alias.width ?? setWidth,
      height: alias.height ?? setHeight
    }
  }
}

const sortObject = (value) =>
  Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)))
output.icons = sortObject(output.icons)
output.aliases = sortObject(output.aliases)
if (Object.keys(output.aliases).length === 0) delete output.aliases

mkdirSync(dirname(outputFile), { recursive: true })
writeFileSync(outputFile, `${JSON.stringify(output, null, 2)}\n`)
const iconCount = Object.keys(output.icons).length + Object.keys(output.aliases ?? {}).length
console.log(`Wrote ${outputFile} (${iconCount} icons, ${JSON.stringify(output).length} bytes)`)
