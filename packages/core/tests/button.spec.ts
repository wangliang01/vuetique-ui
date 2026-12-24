import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { mount } from '@vue/test-utils'
import { ButtonRoot } from '../src'

describe('ButtonRoot（无头）', () => {
  it('默认渲染 <button type="button"> 并输出 data-vt-part', () => {
    const wrapper = mount(ButtonRoot, { slots: { default: () => '保存' } })
    const root = wrapper.find('[data-vt-part="button"]')
    expect(root.element.tagName).toBe('BUTTON')
    expect(root.attributes('type')).toBe('button')
    expect(root.text()).toBe('保存')
  })

  it('type 可覆盖为 submit / reset', () => {
    expect(
      mount(ButtonRoot, { props: { type: 'submit' } })
        .find('[data-vt-part="button"]')
        .attributes('type')
    ).toBe('submit')
    expect(
      mount(ButtonRoot, { props: { type: 'reset' } })
        .find('[data-vt-part="button"]')
        .attributes('type')
    ).toBe('reset')
  })

  it('点击触发透传的 onClick', async () => {
    const onClick = vi.fn()
    const wrapper = mount(ButtonRoot, { attrs: { onClick } })
    await wrapper.find('[data-vt-part="button"]').trigger('click')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('disabled：原生 disabled + aria-disabled + data-disabled', () => {
    const wrapper = mount(ButtonRoot, { props: { disabled: true } })
    const root = wrapper.find('[data-vt-part="button"]')
    expect(root.attributes('disabled')).toBeDefined()
    expect(root.attributes('aria-disabled')).toBe('true')
    expect(root.attributes('data-disabled')).toBeDefined()
  })

  it('loading：aria-busy / data-loading，并同样禁用（防重复提交）', () => {
    const wrapper = mount(ButtonRoot, { props: { loading: true } })
    const root = wrapper.find('[data-vt-part="button"]')
    expect(root.attributes('aria-busy')).toBe('true')
    expect(root.attributes('data-loading')).toBeDefined()
    expect(root.attributes('disabled')).toBeDefined()
  })

  it('as="a"：渲染链接标签，不输出 type 与原生 disabled，只用 aria-disabled 标记禁用', () => {
    const wrapper = mount(ButtonRoot, {
      props: { as: 'a', disabled: true },
      slots: { default: () => '链接' }
    })
    const link = wrapper.find('[data-vt-part="button"]')
    expect(link.element.tagName).toBe('A')
    expect(link.attributes('type')).toBeUndefined()
    expect(link.attributes('disabled')).toBeUndefined()
    expect(link.attributes('aria-disabled')).toBe('true')
    expect(link.attributes('data-disabled')).toBeDefined()
  })

  it('asChild：不渲染自己的 button，属性合并到唯一子元素', () => {
    const wrapper = mount(ButtonRoot, {
      props: { asChild: true },
      slots: { default: () => h('a', { href: '/docs' }, '文档') }
    })
    expect(wrapper.find('button').exists()).toBe(false)
    const link = wrapper.find('a')
    expect(link.attributes('href')).toBe('/docs')
    expect(link.attributes('data-vt-part')).toBe('button')
    expect(link.attributes('type')).toBeUndefined()
  })
})
