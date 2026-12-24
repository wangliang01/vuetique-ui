import { describe, expect, it } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { ColRoot, ContainerRoot, RowRoot, SpacerRoot } from '../src'

describe('ColRoot（无头栅格列）', () => {
  it('默认渲染 <div> 并输出 data-vt-part="col"，不输出未设置的栅格属性', () => {
    const wrapper = mount(ColRoot, { slots: { default: () => '内容' } })
    const root = wrapper.find('[data-vt-part="col"]')
    expect(root.element.tagName).toBe('DIV')
    expect(root.text()).toBe('内容')
    for (const attr of [
      'data-cols',
      'data-sm',
      'data-md',
      'data-lg',
      'data-xl',
      'data-offset',
      'data-offset-md',
      'data-order',
      'data-align-self'
    ]) {
      expect(root.attributes(attr), attr).toBeUndefined()
    }
  })

  it('cols 与断点 props 归一化为 data-*：数字、字符串、auto 与等宽布尔', () => {
    const wrapper = mount(ColRoot, {
      props: { cols: 12, sm: '6', md: 4, lg: 'auto', xl: true }
    })
    const root = wrapper.find('[data-vt-part="col"]')
    expect(root.attributes('data-cols')).toBe('12')
    expect(root.attributes('data-sm')).toBe('6')
    expect(root.attributes('data-md')).toBe('4')
    expect(root.attributes('data-lg')).toBe('auto')
    expect(root.attributes('data-xl')).toBe('true')
  })

  it('断点 props 传空字符串等同等宽；传 false 不输出属性', () => {
    const wrapper = mount(ColRoot, {
      props: { cols: false, sm: '', md: false }
    })
    const root = wrapper.find('[data-vt-part="col"]')
    expect(root.attributes('data-cols')).toBeUndefined()
    expect(root.attributes('data-sm')).toBe('true')
    expect(root.attributes('data-md')).toBeUndefined()
  })

  it('offset / order 支持基础与断点写法，并保留 0', () => {
    const wrapper = mount(ColRoot, {
      props: {
        offset: 2,
        offsetMd: '8',
        offsetLg: 0,
        order: 1,
        orderSm: '2',
        orderMd: 'last',
        alignSelf: 'center'
      }
    })
    const root = wrapper.find('[data-vt-part="col"]')
    expect(root.attributes('data-offset')).toBe('2')
    expect(root.attributes('data-offset-md')).toBe('8')
    expect(root.attributes('data-offset-lg')).toBe('0')
    expect(root.attributes('data-order')).toBe('1')
    expect(root.attributes('data-order-sm')).toBe('2')
    expect(root.attributes('data-order-md')).toBe('last')
    expect(root.attributes('data-align-self')).toBe('center')
  })

  it('tag 切换标签名，class 与其余 attrs 透传', () => {
    const wrapper = mount(ColRoot, {
      props: { as: 'section', cols: 12 },
      attrs: { class: 'extra', 'data-test': 'x' }
    })
    const root = wrapper.find('[data-vt-part="col"]')
    expect(root.element.tagName).toBe('SECTION')
    expect(root.classes()).toContain('extra')
    expect(root.attributes('data-test')).toBe('x')
    expect(root.attributes('data-cols')).toBe('12')
  })
})

describe('RowRoot（无头栅格行）', () => {
  it('默认渲染 data-vt-part="row"，不输出对齐与 gutter 属性', () => {
    const wrapper = mount(RowRoot, { slots: { default: () => '行内容' } })
    const root = wrapper.find('[data-vt-part="row"]')
    expect(root.element.tagName).toBe('DIV')
    expect(root.text()).toBe('行内容')
    expect(root.attributes('data-no-gutters')).toBeUndefined()
    expect(root.attributes('data-dense')).toBeUndefined()
    expect(root.attributes('data-align')).toBeUndefined()
    expect(root.attributes('data-justify')).toBeUndefined()
    expect(root.attributes('data-align-content')).toBeUndefined()
  })

  it('no-gutters / dense 与 align / justify / align-content 输出到 data-*', () => {
    const wrapper = mount(RowRoot, {
      props: {
        noGutters: true,
        dense: true,
        align: 'center',
        justify: 'space-between',
        alignContent: 'stretch'
      }
    })
    const root = wrapper.find('[data-vt-part="row"]')
    expect(root.attributes('data-no-gutters')).toBe('')
    expect(root.attributes('data-dense')).toBe('')
    expect(root.attributes('data-align')).toBe('center')
    expect(root.attributes('data-justify')).toBe('space-between')
    expect(root.attributes('data-align-content')).toBe('stretch')
  })

  it('tag 切换标签名', () => {
    const wrapper = mount(RowRoot, { props: { as: 'ul' } })
    expect(wrapper.find('[data-vt-part="row"]').element.tagName).toBe('UL')
  })
})

describe('ContainerRoot / SpacerRoot（无头布局底座）', () => {
  it('ContainerRoot：data-vt-part="container"，fluid 输出存在即生效属性', () => {
    const plain = mount(ContainerRoot)
    const plainRoot = plain.find('[data-vt-part="container"]')
    expect(plainRoot.element.tagName).toBe('DIV')
    expect(plainRoot.attributes('data-fluid')).toBeUndefined()

    const fluid = mount(ContainerRoot, { props: { fluid: true, as: 'main' } })
    const fluidRoot = fluid.find('[data-vt-part="container"]')
    expect(fluidRoot.element.tagName).toBe('MAIN')
    expect(fluidRoot.attributes('data-fluid')).toBe('')
  })

  it('SpacerRoot：data-vt-part="spacer"，支持 tag', () => {
    const wrapper = mount(SpacerRoot, { props: { as: 'span' } })
    const root = wrapper.find('[data-vt-part="spacer"]')
    expect(root.element.tagName).toBe('SPAN')
  })
})

describe('栅格无头组件 SSR', () => {
  it('服务端渲染输出稳定的 data-vt-part 与栅格 data-*', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(RowRoot, { noGutters: true }, () =>
            h(ColRoot, { cols: 12, md: 6, orderMd: 2 }, () => 'A')
          )
      })
    )
    expect(html).toContain('data-vt-part="row"')
    expect(html).toContain('data-no-gutters')
    expect(html).toContain('data-vt-part="col"')
    expect(html).toContain('data-cols="12"')
    expect(html).toContain('data-md="6"')
    expect(html).toContain('data-order-md="2"')
  })
})
