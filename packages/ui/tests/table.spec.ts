import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtTable } from '../src'

const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
const tableCss = readFileSync(resolve(stylesDir, 'table.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  ''
)
const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')
const indexCss = readFileSync(resolve(stylesDir, 'index.css'), 'utf8')

const desserts = [
  { dessert: 'Frozen Yogurt', calories: 159, fat: 6 },
  { dessert: 'Ice cream sandwich', calories: 237, fat: 9 },
  { dessert: 'Eclair', calories: 262, fat: 16 }
]

/** 管理后台模板 simple-table 用法：原生 caption / thead / tbody / tr / th / td 从默认插槽进入内置 table。 */
function nativeTableSlot() {
  return [
    h('caption', null, 'Desserts (100g servings)'),
    h('thead', null, [
      h('tr', null, [
        h('th', { scope: 'col' }, 'Dessert'),
        h('th', { scope: 'col' }, 'Calories'),
        h('th', { scope: 'col' }, 'Fat (g)')
      ])
    ]),
    h(
      'tbody',
      null,
      desserts.map((item) =>
        h('tr', { key: item.dessert }, [
          h('td', null, item.dessert),
          h('td', null, item.calories),
          h('td', null, item.fat)
        ])
      )
    )
  ]
}

describe('VtTable（默认皮肤）', () => {
  it('根元素输出 vt-table 类名、table 部件钩子与默认 density，原生表格结构来自默认插槽', () => {
    const wrapper = mount(VtTable, { slots: { default: nativeTableSlot } })
    const root = wrapper.find('.vt-table')
    expect(root.exists()).toBe(true)
    expect(root.element.tagName).toBe('DIV')
    expect(root.attributes('data-vt-part')).toBe('table')
    expect(root.attributes('data-density')).toBe('default')

    const tableWrapper = root.find('.vt-table__wrapper')
    expect(tableWrapper.exists()).toBe(true)
    expect(tableWrapper.attributes('data-vt-part')).toBe('table-wrapper')

    const table = tableWrapper.find('table')
    expect(table.exists()).toBe(true)
    expect(table.find('caption').text()).toBe('Desserts (100g servings)')
    expect(table.findAll('thead th')).toHaveLength(3)
    expect(table.findAll('tbody tr')).toHaveLength(3)
    expect(table.find('tbody tr td').text()).toBe('Frozen Yogurt')
  })

  it('density 映射到 data-density；fixed-header / fixed-footer / hover / striped 为存在即生效属性', () => {
    for (const density of ['default', 'comfortable', 'compact'] as const) {
      const wrapper = mount(VtTable, { props: { density } })
      expect(wrapper.find('.vt-table').attributes('data-density')).toBe(density)
    }

    const wrapper = mount(VtTable, {
      props: { fixedHeader: true, fixedFooter: true, hover: true, striped: true }
    })
    const root = wrapper.find('.vt-table')
    expect(root.attributes('data-fixed-header')).toBe('')
    expect(root.attributes('data-fixed-footer')).toBe('')
    expect(root.attributes('data-hover')).toBe('')
    expect(root.attributes('data-striped')).toBe('')
  })

  it('不传布尔 props 时不输出对应 data-*；class / style / 其他属性透传并与 vt-table 合并', () => {
    const wrapper = mount(VtTable, {
      attrs: { class: 'mb-6', style: 'max-width: 640px', 'aria-label': '甜点表格' }
    })
    const root = wrapper.find('.vt-table')
    expect(root.classes()).toContain('vt-table')
    expect(root.classes()).toContain('mb-6')
    expect(root.attributes('style')).toContain('max-width: 640px')
    expect(root.attributes('aria-label')).toBe('甜点表格')
    expect(root.attributes('data-fixed-header')).toBeUndefined()
    expect(root.attributes('data-fixed-footer')).toBeUndefined()
    expect(root.attributes('data-hover')).toBeUndefined()
    expect(root.attributes('data-striped')).toBeUndefined()
    expect(root.attributes('data-vt-theme')).toBeUndefined()
    expect(root.attributes('data-fixed-height')).toBeUndefined()
  })

  it('height 写到包裹层：数字与数字字符串补 px，带单位字符串原样保留，空值不输出', () => {
    const slots = { default: nativeTableSlot }
    const asNumber = mount(VtTable, { props: { height: 250 }, slots })
    expect((asNumber.find('.vt-table__wrapper').element as HTMLElement).style.height).toBe('250px')
    expect(asNumber.find('.vt-table').attributes('data-fixed-height')).toBe('')

    const asNumericString = mount(VtTable, { props: { height: '250' }, slots })
    expect((asNumericString.find('.vt-table__wrapper').element as HTMLElement).style.height).toBe(
      '250px'
    )

    const asCssUnit = mount(VtTable, { props: { height: '60vh' }, slots })
    expect((asCssUnit.find('.vt-table__wrapper').element as HTMLElement).style.height).toBe('60vh')

    const empty = mount(VtTable, { props: { height: '' }, slots })
    expect(empty.find('.vt-table__wrapper').attributes('style')).toBeUndefined()
    expect(empty.find('.vt-table').attributes('data-fixed-height')).toBeUndefined()
  })

  it('theme 输出 data-vt-theme，供 tokens.css 的亮 / 暗主题块接管；tag 可更换根标签', () => {
    const dark = mount(VtTable, { props: { theme: 'dark', tag: 'section' } })
    expect(dark.element.tagName).toBe('SECTION')
    expect(dark.find('.vt-table').attributes('data-vt-theme')).toBe('dark')

    const light = mount(VtTable, { props: { theme: 'light' } })
    expect(light.find('.vt-table').attributes('data-vt-theme')).toBe('light')

    const plain = mount(VtTable)
    expect(plain.element.tagName).toBe('DIV')
    expect(plain.find('.vt-table').attributes('data-vt-theme')).toBeUndefined()
  })

  it('top / bottom 插槽位于包裹层前后；default 存在时 wrapper 插槽不渲染', () => {
    const wrapper = mount(VtTable, {
      slots: {
        top: () => h('div', { class: 'top-slot' }, '顶部'),
        default: nativeTableSlot,
        wrapper: () => h('div', { class: 'wrapper-slot' }, '自定义包裹'),
        bottom: () => h('div', { class: 'bottom-slot' }, '底部')
      }
    })
    expect(wrapper.find('.top-slot').text()).toBe('顶部')
    expect(wrapper.find('.vt-table__wrapper table').exists()).toBe(true)
    expect(wrapper.find('.wrapper-slot').exists()).toBe(false)
    expect(wrapper.find('.bottom-slot').text()).toBe('底部')

    const html = wrapper.html()
    expect(html.indexOf('top-slot')).toBeLessThan(html.indexOf('vt-table__wrapper'))
    expect(html.indexOf('vt-table__wrapper')).toBeLessThan(html.indexOf('bottom-slot'))
    // 与 Vuetify 一致：有 top / bottom 插槽时输出 has-top / has-bottom 钩子
    expect(wrapper.find('.vt-table').attributes('data-has-top')).toBeDefined()
    expect(wrapper.find('.vt-table').attributes('data-has-bottom')).toBeDefined()

    const plain = mount(VtTable, { slots: { default: nativeTableSlot } })
    expect(plain.find('.vt-table').attributes('data-has-top')).toBeUndefined()
    expect(plain.find('.vt-table').attributes('data-has-bottom')).toBeUndefined()
  })

  it('没有默认插槽时改用 wrapper 插槽，不渲染内置包裹层与 table', () => {
    const wrapper = mount(VtTable, {
      slots: { wrapper: () => h('div', { class: 'wrapper-slot' }, '自定义包裹') }
    })
    expect(wrapper.find('.vt-table__wrapper').exists()).toBe(false)
    expect(wrapper.find('table').exists()).toBe(false)
    expect(wrapper.find('.wrapper-slot').text()).toBe('自定义包裹')
  })
})

describe('VtTable 无障碍与 SSR', () => {
  const axeRules = { rules: { region: { enabled: false } } }

  it('带 caption 与 th scope 的原生表格通过 axe 无障碍检查', async () => {
    const wrapper = mount(VtTable, { slots: { default: nativeTableSlot }, attachTo: document.body })
    expect(await axe(wrapper.find('.vt-table').element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })

  it('SSR 输出包裹层与原生 table，客户端 hydrate 无 mismatch 警告', async () => {
    const App = {
      render: () =>
        h(
          VtTable,
          { density: 'compact', fixedHeader: true, height: 250, theme: 'dark' },
          { default: nativeTableSlot }
        )
    }
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('vt-table__wrapper')
    expect(html).toContain('<table')
    expect(html).toContain('data-fixed-header')
    expect(html).toMatch(/height:\s*250px/)
    expect(html).toContain('data-vt-theme="dark"')

    const container = document.createElement('div')
    container.innerHTML = html
    document.body.appendChild(container)
    const warns: string[] = []
    const app = createSSRApp(App)
    app.config.warnHandler = (msg) => warns.push(msg)
    app.mount(container)
    await nextTick()
    app.unmount()
    container.remove()
    expect(warns).toEqual([])
  })
})

describe('table.css：与 Vuetify VTable / 默认主题覆盖一致的样式钩子', () => {
  it('基础：surface 背景、on-surface 70% 正文、默认主题0.9375rem 字号、1.5 行高与纵向伸缩布局', () => {
    expect(tableCss).toMatch(/\.vt-table\s*\{[^}]*display:\s*flex;[^}]*flex-direction:\s*column;/)
    expect(tableCss).toMatch(/\.vt-table\s*\{[^}]*border-radius:\s*inherit;/)
    expect(tableCss).toMatch(/\.vt-table\s*\{[^}]*background-color:\s*var\(--vt-color-surface\);/)
    expect(tableCss).toMatch(
      /\.vt-table\s*\{[^}]*color:\s*color-mix\([^;]*var\(--vt-color-on-surface\) 70%[^;]*\);/
    )
    expect(tableCss).toMatch(/\.vt-table\s*\{[^}]*font-size:\s*var\(--vt-font-size-md\);/)
    expect(tableCss).toMatch(/\.vt-table\s*\{[^}]*line-height:\s*1\.5;/)
  })

  it('density 映射：default 56/50、comfortable 48/42、compact 40/34（行高以 默认主题50px 为基准）', () => {
    expect(tableCss).toMatch(
      /\.vt-table\s*\{[^}]*--vt-table-header-height:\s*56px;[^}]*--vt-table-row-height:\s*50px;/
    )
    expect(tableCss).toMatch(
      /\.vt-table\[data-density='comfortable'\]\s*\{[^}]*--vt-table-header-height:\s*48px;[^}]*--vt-table-row-height:\s*42px;/
    )
    expect(tableCss).toMatch(
      /\.vt-table\[data-density='compact'\]\s*\{[^}]*--vt-table-header-height:\s*40px;[^}]*--vt-table-row-height:\s*34px;/
    )
  })

  it('单元格：16px 列内边距、首尾 24px；表头 0.8125rem / 500 / 0.2px 字距 / 大写 / 90% on-surface', () => {
    expect(tableCss).toMatch(
      /\.vt-table > \.vt-table__wrapper > table th,\s*\.vt-table > \.vt-table__wrapper > table td\s*\{[^}]*padding:\s*0 16px;/
    )
    expect(tableCss).toMatch(
      /\.vt-table > \.vt-table__wrapper > table > thead > tr > :first-child,\s*\.vt-table > \.vt-table__wrapper > table > tbody > tr > :first-child\s*\{[^}]*padding-inline-start:\s*24px;/
    )
    expect(tableCss).toMatch(
      /\.vt-table > \.vt-table__wrapper > table > thead > tr > :last-child,\s*\.vt-table > \.vt-table__wrapper > table > tbody > tr > :last-child\s*\{[^}]*padding-inline-end:\s*24px;/
    )
    expect(tableCss).toMatch(
      /\.vt-table > \.vt-table__wrapper > table td\s*\{[^}]*height:\s*var\(--vt-table-row-height\);/
    )
    expect(tableCss).toMatch(
      /\.vt-table > \.vt-table__wrapper > table th\s*\{[^}]*height:\s*var\(--vt-table-header-height\);[^}]*color:\s*color-mix\([^;]*var\(--vt-color-on-surface\) 90%[^;]*\);[^}]*font-size:\s*var\(--vt-font-size-sm\);[^}]*font-weight:\s*500;[^}]*letter-spacing:\s*0\.2px;[^}]*text-transform:\s*uppercase;/
    )
  })

  it('分隔线：表头下边框、tbody 行间边框、tfoot 上边框都走 --vt-color-border', () => {
    expect(tableCss).toMatch(
      /thead > tr > th\s*\{[^}]*border-bottom:\s*thin solid var\(--vt-color-border\);/
    )
    expect(tableCss).toMatch(
      /tbody > tr:not\(:last-child\)[^{]*\{[^}]*border-bottom:\s*thin solid var\(--vt-color-border\);/
    )
    expect(tableCss).toMatch(
      /tfoot > tr > td[^{]*\{[^}]*border-top:\s*thin solid var\(--vt-color-border\);/
    )
  })

  it('fixed-header：thead sticky 置顶，th 用 surface 背景 + 内阴影替代重复下边框', () => {
    expect(tableCss).toMatch(
      /\.vt-table\[data-fixed-header\] > \.vt-table__wrapper > table > thead\s*\{[^}]*position:\s*sticky;[^}]*top:\s*0;[^}]*z-index:\s*2;/
    )
    expect(tableCss).toMatch(
      /\.vt-table\[data-fixed-header\][^{]*thead > tr > th\s*\{[^}]*border-bottom:\s*0;[^}]*background-color:\s*var\(--vt-color-surface\);[^}]*box-shadow:\s*inset 0 -1px 0 var\(--vt-color-border\);/
    )
  })

  it('fixed-footer：tfoot 行 sticky 置底，单元格用 surface 背景 + 内阴影替代重复上边框', () => {
    expect(tableCss).toMatch(
      /\.vt-table\[data-fixed-footer\] > \.vt-table__wrapper > table > tfoot > tr\s*\{[^}]*position:\s*sticky;[^}]*bottom:\s*0;[^}]*z-index:\s*1;/
    )
    expect(tableCss).toMatch(
      /\.vt-table\[data-fixed-footer\][^{]*tfoot > tr > td[^{]*\{[^}]*border-top:\s*0;[^}]*background-color:\s*var\(--vt-color-surface\);[^}]*box-shadow:\s*inset 0 1px 0 var\(--vt-color-border\);/
    )
  })

  it('hover：单元格相对定位，行悬停时叠加 管理后台模板 hover-opacity 0.06 的 on-surface 叠层', () => {
    expect(tableCss).toMatch(
      /\.vt-table\[data-hover\] > \.vt-table__wrapper > table > tbody > tr > td\s*\{[^}]*position:\s*relative;/
    )
    expect(tableCss).toMatch(
      /\.vt-table\[data-hover\][^{]*tbody > tr:hover > td::after\s*\{[^}]*content:\s*'';[^}]*position:\s*absolute;[^}]*background:\s*color-mix\([^;]*var\(--vt-color-on-surface\) 6%[^;]*\);[^}]*pointer-events:\s*none;/
    )
  })

  it('striped：奇数行（第 1、3、5… 行）使用 surface-muted 背景', () => {
    expect(tableCss).toMatch(
      /\.vt-table\[data-striped\][^{]*tbody > tr:nth-child\(odd\)[^{]*\{[^}]*background-color:\s*var\(--vt-color-surface-muted\);/
    )
  })

  it('包裹层：flex 填充、圆角继承、overflow auto；height 档位纵向滚动；table 宽 100% 且收紧间距', () => {
    expect(tableCss).toMatch(
      /\.vt-table__wrapper\s*\{[^}]*flex:\s*1 1 auto;[^}]*border-radius:\s*inherit;[^}]*overflow:\s*auto;/
    )
    expect(tableCss).toMatch(
      /\.vt-table\[data-fixed-height\] > \.vt-table__wrapper\s*\{[^}]*overflow-y:\s*auto;/
    )
    expect(tableCss).toMatch(
      /\.vt-table > \.vt-table__wrapper > table\s*\{[^}]*width:\s*100%;[^}]*border-spacing:\s*0;/
    )
  })

  it('尊重 prefers-reduced-motion：关闭表格与单元格的过渡动画', () => {
    expect(tableCss).toMatch(/@media \(prefers-reduced-motion: reduce\)[^@]*transition:\s*none;/)
  })

  it('不写具体色值（#hex / rgb() / rgba()），引用的 --vt-* 令牌都在 tokens.css 中定义', () => {
    expect(tableCss).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(tableCss).not.toMatch(/\brgba?\(\s*\d/)
    const defined = new Set([...tokensCss.matchAll(/(--vt-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]))
    const used = [...tableCss.matchAll(/var\((--vt-[a-z0-9-]+)/gi)].map((m) => m[1])
    expect(used.length).toBeGreaterThan(0)
    for (const name of used) {
      if (name.startsWith('--vt-table-')) continue // 组件局部变量（本文件定义）
      expect(defined.has(name), name).toBe(true)
    }
  })

  it('table.css 已并入皮肤样式入口 styles/index.css', () => {
    expect(indexCss).toMatch(/@import '\.\/table\.css';/)
  })
})
