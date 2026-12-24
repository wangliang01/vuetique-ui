/**
 * 骨架屏结构生成（对齐 Vuetify 3.6.13 VSkeletonLoader 的 rootTypes 表与 genStructure 算法）。
 *
 * 纯函数：给定 type（字符串或数组，支持逗号分隔与 `@N` 重复次数），展开成骨骼树。
 * 无法识别的 type 原样生成单个叶子骨骼（与 Vuetify 一致：未知 key 得到空 children）。
 */
export interface SkeletonBone {
  type: string
  children: SkeletonNode[]
}

export type SkeletonNode = SkeletonBone | SkeletonNode[]

export const skeletonRootTypes: Record<string, string> = {
  actions: 'button@2',
  article: 'heading, paragraph',
  avatar: 'avatar',
  button: 'button',
  card: 'image, heading',
  'card-avatar': 'image, list-item-avatar',
  chip: 'chip',
  'date-picker': 'list-item, heading, divider, date-picker-options, date-picker-days, actions',
  'date-picker-options': 'text, avatar@2',
  'date-picker-days': 'avatar@28',
  divider: 'divider',
  heading: 'heading',
  image: 'image',
  'list-item': 'text',
  'list-item-avatar': 'avatar, text',
  'list-item-two-line': 'sentences',
  'list-item-avatar-two-line': 'avatar, sentences',
  'list-item-three-line': 'paragraph',
  'list-item-avatar-three-line': 'avatar, paragraph',
  ossein: 'ossein',
  paragraph: 'text@3',
  sentences: 'text@2',
  subtitle: 'text',
  table: 'table-heading, table-thead, table-tbody, table-tfoot',
  'table-heading': 'chip, text',
  'table-thead': 'heading@6',
  'table-tbody': 'table-row-divider@6',
  'table-row-divider': 'table-row, divider',
  'table-row': 'text@6',
  'table-tfoot': 'text@2, avatar@2',
  text: 'text'
}

function genBone(type: string, children: SkeletonNode[] = []): SkeletonBone {
  return { type, children }
}

function genBones(bone: string): SkeletonNode[] {
  const [type, length] = bone.split('@')
  const count = Number(length) || 0
  return Array.from({ length: count }, () => genStructure(type))
}

function mapBones(bones: string): SkeletonNode[] {
  return bones
    .replace(/\s/g, '')
    .split(',')
    .map((type) => genStructure(type))
}

function genStructure(type: string): SkeletonNode {
  if (!type) return genBone('')

  const bone = skeletonRootTypes[type]
  let children: SkeletonNode[] = []

  if (type === bone) {
    // 叶子类型：不再展开
  } else if (type.includes(',')) {
    return mapBones(type)
  } else if (type.includes('@')) {
    return genBones(type)
  } else if (bone !== undefined && bone.includes(',')) {
    children = mapBones(bone)
  } else if (bone !== undefined && bone.includes('@')) {
    children = genBones(bone)
  } else if (bone) {
    children.push(genStructure(bone))
  }

  return genBone(type, children)
}

/** 把 type（字符串或数组）展开成骨骼树；多个 type 以逗号拼接后统一展开（对齐 Vuetify） */
export function generateSkeleton(type: string | string[]): SkeletonNode[] {
  const types = Array.isArray(type) ? type : [type]
  const flat = generateTop(types.join(','))
  return flat
}

function generateTop(joined: string): SkeletonNode[] {
  const node = genStructure(joined)
  return Array.isArray(node) ? node : [node]
}
