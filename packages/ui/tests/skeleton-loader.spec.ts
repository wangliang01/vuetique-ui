import { describe, expect, it } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtSkeletonLoader } from '../src'
import { generateSkeleton } from '../src/utils/skeleton'

const axeRules = { rules: { region: { enabled: false } } }

function bonesOf(wrapper: ReturnType<typeof mount>): HTMLElement[] {
  return [...wrapper.element.querySelectorAll<HTMLElement>('[data-vt-part="skeleton-bone"]')]
}

describe('VtSkeletonLoader 根元素与默认状态', () => {
  it('无默认插槽时渲染 ossein 骨架并带加载语义', () => {
    const wrapper = mount(VtSkeletonLoader)
    const root = wrapper.find('.vt-skeleton-loader')
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-vt-part')).toBe('skeleton')
    expect(root.attributes('role')).toBe('alert')
    expect(root.attributes('aria-busy')).toBe('true')
    expect(root.attributes('aria-live')).toBe('polite')
    expect(root.attributes('aria-label')).toBe('Loading')
    const bones = bonesOf(wrapper)
    expect(bones).toHaveLength(1)
    expect(bones[0].dataset.type).toBe('ossein')
    expect(bones[0].dataset.vtPart).toBe('skeleton-bone')
  })

  it('有默认插槽且 loading=false 时渲染插槽、不输出骨骼', () => {
    const wrapper = mount(VtSkeletonLoader, { slots: { default: () => h('p', '内容') } })
    expect(wrapper.text()).toBe('内容')
    expect(bonesOf(wrapper)).toHaveLength(0)
    expect(wrapper.find('.vt-skeleton-loader').attributes('aria-busy')).toBe('false')
    expect(wrapper.find('[data-vt-part="skeleton-bone"]').exists()).toBe(false)
  })

  it('有默认插槽但 loading=true 时仍显示骨架（不渲染插槽）', () => {
    const wrapper = mount(VtSkeletonLoader, {
      props: { loading: true, type: 'text' },
      slots: { default: () => h('p', '内容') }
    })
    expect(wrapper.text()).not.toContain('内容')
    expect(bonesOf(wrapper)).toHaveLength(1)
  })

  it('loading 切换后插槽与骨架互换', async () => {
    const wrapper = mount(VtSkeletonLoader, {
      props: { loading: true, type: 'text' },
      slots: { default: () => h('p', '已加载') }
    })
    await wrapper.setProps({ loading: false })
    expect(wrapper.text()).toBe('已加载')
    expect(bonesOf(wrapper)).toHaveLength(0)
  })

  it('boilerplate 关闭加载语义与 shimmer 标记', () => {
    const wrapper = mount(VtSkeletonLoader, { props: { type: 'text', boilerplate: true } })
    const root = wrapper.find('.vt-skeleton-loader')
    expect(root.attributes('data-boilerplate')).toBe('true')
    expect(root.attributes('role')).toBeUndefined()
    expect(root.attributes('aria-busy')).toBeUndefined()
    expect(root.attributes('aria-live')).toBeUndefined()
    expect(root.attributes('aria-label')).toBeUndefined()
    expect(bonesOf(wrapper)).toHaveLength(1)
  })
})

describe('VtSkeletonLoader 类型', () => {
  it('单个类型：avatar / heading / text / button / divider 各输出 1 块', () => {
    for (const type of ['avatar', 'heading', 'text', 'button', 'divider', 'image', 'chip']) {
      const wrapper = mount(VtSkeletonLoader, { props: { type } })
      const bones = bonesOf(wrapper)
      expect(bones, type).toHaveLength(1)
      expect(bones[0].dataset.type, type).toBe(type)
    }
  })

  it('sentences 外层骨骼包住 2 个 text 块', () => {
    const wrapper = mount(VtSkeletonLoader, { props: { type: 'sentences' } })
    const bones = bonesOf(wrapper)
    expect(bones.map((el) => el.dataset.type)).toEqual(['sentences', 'text', 'text'])
  })

  it('paragraph → 外层骨骼 + 3 个 text；article → article 包住 heading 与 paragraph', () => {
    const paragraph = mount(VtSkeletonLoader, { props: { type: 'paragraph' } })
    expect(bonesOf(paragraph).map((el) => el.dataset.type)).toEqual([
      'paragraph',
      'text',
      'text',
      'text'
    ])

    const article = mount(VtSkeletonLoader, { props: { type: 'article' } })
    expect(bonesOf(article).map((el) => el.dataset.type)).toEqual([
      'article',
      'heading',
      'paragraph',
      'text',
      'text',
      'text'
    ])
  })

  it('card → card 包住 image + heading；card-avatar → image + list-item-avatar(avatar, text)', () => {
    const card = mount(VtSkeletonLoader, { props: { type: 'card' } })
    expect(bonesOf(card).map((el) => el.dataset.type)).toEqual(['card', 'image', 'heading'])

    const cardAvatar = mount(VtSkeletonLoader, { props: { type: 'card-avatar' } })
    expect(bonesOf(cardAvatar).map((el) => el.dataset.type)).toEqual([
      'card-avatar',
      'image',
      'list-item-avatar',
      'avatar',
      'text'
    ])
  })

  it('list-item-avatar-two-line → avatar + sentences(2 个 text)', () => {
    const wrapper = mount(VtSkeletonLoader, { props: { type: 'list-item-avatar-two-line' } })
    expect(bonesOf(wrapper).map((el) => el.dataset.type)).toEqual([
      'list-item-avatar-two-line',
      'avatar',
      'sentences',
      'text',
      'text'
    ])
  })

  it('type 数组按顺序展开（heading + text）', () => {
    const wrapper = mount(VtSkeletonLoader, { props: { type: ['heading', 'text'] } })
    expect(bonesOf(wrapper).map((el) => el.dataset.type)).toEqual(['heading', 'text'])
  })

  it('table 复合类型展开表头、表体与表尾', () => {
    const wrapper = mount(VtSkeletonLoader, { props: { type: 'table' } })
    const types = bonesOf(wrapper).map((el) => el.dataset.type)
    expect(types[0]).toBe('table')
    expect(
      types.filter((t) =>
        ['table-heading', 'table-thead', 'table-tbody', 'table-tfoot'].includes(t)
      )
    ).toEqual(['table-heading', 'table-thead', 'table-tbody', 'table-tfoot'])
    // table-tfoot 含 text@2 + avatar@2
    expect(types.filter((t) => t === 'avatar')).toHaveLength(2)
    // table-thead 含 heading@6
    expect(types.filter((t) => t === 'heading').length).toBeGreaterThanOrEqual(6)
  })

  it('未知 type 仍渲染单块骨骼', () => {
    const wrapper = mount(VtSkeletonLoader, { props: { type: 'unknown-type' } })
    const bones = bonesOf(wrapper)
    expect(bones).toHaveLength(1)
    expect(bones[0].dataset.type).toBe('unknown-type')
  })

  it('generateSkeleton 纯函数结果稳定', () => {
    expect(generateSkeleton('card')).toEqual([
      {
        type: 'card',
        children: [
          { type: 'image', children: [] },
          { type: 'heading', children: [] }
        ]
      }
    ])
    expect(generateSkeleton('text@2')).toEqual([
      { type: 'text', children: [] },
      { type: 'text', children: [] }
    ])
    expect(generateSkeleton('')).toHaveLength(1)
  })
})

describe('VtSkeletonLoader 颜色、尺寸与标签', () => {
  it('语义色写入 data-color，不写内联背景', () => {
    const wrapper = mount(VtSkeletonLoader, { props: { color: 'primary', type: 'text' } })
    const root = wrapper.find('.vt-skeleton-loader')
    expect(root.attributes('data-color')).toBe('primary')
    expect((root.element as HTMLElement).style.backgroundColor).toBe('')
  })

  it('任意 CSS 颜色作为内联背景色', () => {
    const wrapper = mount(VtSkeletonLoader, {
      props: { color: 'rgb(1, 2, 3)', type: 'text' }
    })
    const root = wrapper.find('.vt-skeleton-loader')
    expect(root.attributes('data-color')).toBeUndefined()
    expect((root.element as HTMLElement).style.backgroundColor).toBe('rgb(1, 2, 3)')
  })

  it('尺寸与 elevation 仅在加载时生效，接受数字与字符串', async () => {
    const wrapper = mount(VtSkeletonLoader, {
      props: { loading: true, type: 'text', height: 120, width: '50%', elevation: 4 },
      slots: { default: () => '内容' }
    })
    const el = wrapper.find('.vt-skeleton-loader').element as HTMLElement
    expect(el.style.height).toBe('120px')
    expect(el.style.width).toBe('50%')
    expect(el.style.boxShadow).toBe('var(--vt-elevation-4)')

    await wrapper.setProps({ loading: false })
    expect(el.style.height).toBe('')
    expect(el.style.boxShadow).toBe('')
  })

  it('tag 与 loadingText 生效', () => {
    const wrapper = mount(VtSkeletonLoader, {
      props: { type: 'text', tag: 'section', loadingText: '加载中' }
    })
    const root = wrapper.find('section.vt-skeleton-loader')
    expect(root.exists()).toBe(true)
    expect(root.attributes('aria-label')).toBe('加载中')
  })
})

describe('VtSkeletonLoader SSR 与无障碍', () => {
  it('SSR 输出与客户端一致的骨架结构', async () => {
    const html = await renderToString(
      createSSRApp({ render: () => h(VtSkeletonLoader, { type: 'card' }) })
    )
    expect(html).toContain('data-vt-part="skeleton"')
    expect(html).toContain('data-type="image"')
    expect(html).toContain('role="alert"')
  })

  it('axe 检查：加载态与 boilerplate 均无违规', async () => {
    const loading = mount(VtSkeletonLoader, { props: { type: 'card' } })
    await nextTick()
    expect(await axe(loading.element, axeRules)).toHaveNoViolations()

    const boilerplate = mount(VtSkeletonLoader, { props: { type: 'text', boilerplate: true } })
    await nextTick()
    expect(await axe(boilerplate.element, axeRules)).toHaveNoViolations()
  })
})
