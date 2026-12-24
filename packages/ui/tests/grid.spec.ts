import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createSSRApp, h, nextTick, type VNodeChild } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { VtCol, VtContainer, VtRow, VtSpacer } from '../src'

const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
const gridCss = readFileSync(resolve(stylesDir, 'grid.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  ''
)
const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')

/** 取出某个 min-width 的全部 @media 块（容器与列各有一块） */
function mediaBlock(minWidth: number): string {
  const needle = `@media (min-width: ${minWidth}px)`
  const blocks: string[] = []
  let from = 0
  while (true) {
    const start = gridCss.indexOf(needle, from)
    if (start === -1) break
    let depth = 0
    let started = false
    let end = -1
    for (let i = start; i < gridCss.length; i++) {
      const ch = gridCss[i]
      if (ch === '{') {
        depth++
        started = true
      } else if (ch === '}') {
        depth--
        if (started && depth === 0) {
          end = i + 1
          break
        }
      }
    }
    if (end === -1) throw new Error('未闭合的 @media 块')
    blocks.push(gridCss.slice(start, end))
    from = end
  }
  if (blocks.length === 0) throw new Error(`缺少 ${needle}`)
  return blocks.join('\n')
}

describe('VtCol（默认皮肤）', () => {
  it('套上 vt-col 类名并转发栅格 props 到 data-*，内容从默认插槽渲染', () => {
    const wrapper = mount(VtCol, {
      props: {
        cols: 12,
        md: 6,
        lg: 'auto',
        offsetMd: 2,
        order: 1,
        orderLg: 'last',
        alignSelf: 'end'
      },
      slots: { default: () => '列内容' }
    })
    const root = wrapper.find('.vt-col')
    expect(root.exists()).toBe(true)
    expect(root.element.tagName).toBe('DIV')
    expect(root.text()).toBe('列内容')
    expect(root.attributes('data-vt-part')).toBe('col')
    expect(root.attributes('data-cols')).toBe('12')
    expect(root.attributes('data-md')).toBe('6')
    expect(root.attributes('data-lg')).toBe('auto')
    expect(root.attributes('data-offset-md')).toBe('2')
    expect(root.attributes('data-order')).toBe('1')
    expect(root.attributes('data-order-lg')).toBe('last')
    expect(root.attributes('data-align-self')).toBe('end')
  })

  it('默认不输出栅格属性；class / style / attrs 透传并与 vt-col 合并', () => {
    const wrapper = mount(VtCol, {
      attrs: { class: 'mb-6', style: 'min-width: 0' }
    })
    const root = wrapper.find('.vt-col')
    expect(root.classes()).toContain('mb-6')
    expect(root.attributes('style')).toContain('min-width: 0')
    expect(root.attributes('data-cols')).toBeUndefined()
    expect(root.attributes('data-md')).toBeUndefined()
  })

  it('tag 可切换渲染标签', () => {
    const wrapper = mount(VtCol, { props: { tag: 'section', md: 4 } })
    expect(wrapper.element.tagName).toBe('SECTION')
    expect(wrapper.attributes('data-md')).toBe('4')
  })
})

describe('VtRow（默认皮肤）', () => {
  it('套上 vt-row 类名，no-gutters / dense / 对齐 props 输出 data-*，子列正常渲染', () => {
    const wrapper = mount(VtRow, {
      props: { noGutters: true, align: 'center', justify: 'space-between' },
      slots: { default: () => h(VtCol, { cols: 6 }, () => 'A') }
    })
    const root = wrapper.find('.vt-row')
    expect(root.attributes('data-vt-part')).toBe('row')
    expect(root.attributes('data-no-gutters')).toBe('')
    expect(root.attributes('data-align')).toBe('center')
    expect(root.attributes('data-justify')).toBe('space-between')
    expect(root.find('.vt-col').text()).toBe('A')
  })

  it('dense / align-content 与 tag 生效', () => {
    const wrapper = mount(VtRow, {
      props: { dense: true, alignContent: 'space-around', tag: 'ul' }
    })
    const root = wrapper.find('.vt-row')
    expect(root.element.tagName).toBe('UL')
    expect(root.attributes('data-dense')).toBe('')
    expect(root.attributes('data-align-content')).toBe('space-around')
  })
})

describe('VtContainer / VtSpacer（默认皮肤）', () => {
  it('VtContainer 套上 vt-container，fluid 输出 data-fluid，支持 tag', () => {
    const plain = mount(VtContainer, { slots: { default: () => h(VtRow) } })
    expect(plain.find('.vt-container').attributes('data-vt-part')).toBe('container')
    expect(plain.find('.vt-container [data-vt-part="row"]').exists()).toBe(true)

    const fluid = mount(VtContainer, { props: { fluid: true, tag: 'main' } })
    expect(fluid.element.tagName).toBe('MAIN')
    expect(fluid.classes()).toContain('vt-container')
    expect(fluid.attributes('data-fluid')).toBe('')
  })

  it('VtSpacer 套上 vt-spacer，支持 tag', () => {
    const wrapper = mount(VtSpacer)
    expect(wrapper.classes()).toContain('vt-spacer')
    expect(wrapper.attributes('data-vt-part')).toBe('spacer')
    expect(mount(VtSpacer, { props: { tag: 'span' } }).element.tagName).toBe('SPAN')
  })
})

describe('栅格样式（grid.css）：props → data-* 到布局规则的映射', () => {
  it('栅格令牌对齐 Vuetify 默认值与 默认主题的容器覆盖', () => {
    expect(tokensCss).toMatch(/--vt-grid-gutter:\s*24px;/)
    expect(tokensCss).toMatch(/--vt-grid-gutter-dense:\s*8px;/)
    expect(tokensCss).toMatch(/--vt-container-padding-x:\s*16px;/)
    expect(tokensCss).toMatch(/--vt-container-max-width-md:\s*900px;/)
    expect(tokensCss).toMatch(/--vt-container-max-width-lg:\s*1200px;/)
    // 管理后台模板 $container-max-widths：xl / xxl 均为 1440px
    expect(tokensCss).toMatch(/--vt-container-max-width-xl:\s*1440px;/)
    expect(tokensCss).toMatch(/--vt-container-max-width-xxl:\s*1440px;/)
  })

  it('容器：宽度 100%、16px 内边距、按断点限制最大宽度，fluid 取消上限', () => {
    expect(gridCss).toMatch(
      /\.vt-container\s*\{[^}]*width:\s*100%;[^}]*padding:\s*var\(--vt-container-padding-x\);/s
    )
    expect(mediaBlock(960)).toMatch(
      /\.vt-container\s*\{[^}]*max-width:\s*var\(--vt-container-max-width-md\);/s
    )
    expect(mediaBlock(1280)).toMatch(
      /\.vt-container\s*\{[^}]*max-width:\s*var\(--vt-container-max-width-lg\);/s
    )
    expect(mediaBlock(1920)).toMatch(
      /\.vt-container\s*\{[^}]*max-width:\s*var\(--vt-container-max-width-xl\);/s
    )
    expect(gridCss).toMatch(/\.vt-container\[data-fluid\]\s*\{\s*max-width:\s*100%;?\s*\}/)
  })

  it('行：flex 换行、负 gutter 外边距、相邻行间距、dense / no-gutters 覆盖', () => {
    expect(gridCss).toMatch(
      /\.vt-row\s*\{[^}]*display:\s*flex;[^}]*flex-wrap:\s*wrap;[^}]*margin:\s*calc\(var\(--vt-grid-gutter\) \/ -2\);/s
    )
    expect(gridCss).toMatch(
      /\.vt-row \+ \.vt-row\s*\{\s*margin-top:\s*calc\(var\(--vt-grid-gutter\) \/ 2\);?\s*\}/
    )
    expect(gridCss).toMatch(
      /\.vt-row\[data-dense\]\s*\{[^}]*margin:\s*calc\(var\(--vt-grid-gutter-dense\) \/ -2\);/s
    )
    expect(gridCss).toMatch(
      /\.vt-row\[data-dense\] > \.vt-col\s*\{[^}]*padding:\s*calc\(var\(--vt-grid-gutter-dense\) \/ 2\);/s
    )
    expect(gridCss).toMatch(
      /\.vt-row \+ \.vt-row\[data-dense\]:not\(\[data-no-gutters\]\)\s*\{\s*margin-top:\s*calc\(var\(--vt-grid-gutter-dense\) \/ 2\);?\s*\}/
    )
    expect(gridCss).toMatch(/\.vt-row\[data-no-gutters\]\s*\{\s*margin:\s*0;?\s*\}/)
    expect(gridCss).toMatch(/\.vt-row\[data-no-gutters\] > \.vt-col\s*\{\s*padding:\s*0;?\s*\}/)
  })

  it('行对齐：justify / align / align-content 各取值映射到 flex 属性', () => {
    const mappings: Array<[string, string, string]> = [
      ['justify', 'start', 'flex-start'],
      ['justify', 'end', 'flex-end'],
      ['justify', 'center', 'center'],
      ['justify', 'space-between', 'space-between'],
      ['justify', 'space-around', 'space-around'],
      ['justify', 'space-evenly', 'space-evenly'],
      ['align', 'start', 'flex-start'],
      ['align', 'end', 'flex-end'],
      ['align', 'center', 'center'],
      ['align', 'baseline', 'baseline'],
      ['align', 'stretch', 'stretch'],
      ['align-content', 'start', 'flex-start'],
      ['align-content', 'end', 'flex-end'],
      ['align-content', 'center', 'center'],
      ['align-content', 'space-between', 'space-between'],
      ['align-content', 'space-around', 'space-around'],
      ['align-content', 'space-evenly', 'space-evenly'],
      ['align-content', 'stretch', 'stretch']
    ]
    const prop = {
      justify: 'justify-content',
      align: 'align-items',
      'align-content': 'align-content'
    }
    for (const [type, value, css] of mappings) {
      const rule = new RegExp(
        `\\.vt-row\\[data-${type}=['"]${value}['"]\\]\\s*\\{\\s*${prop[type]}:\\s*${css};?\\s*\\}`
      )
      expect(gridCss, `${type}=${value}`).toMatch(rule)
    }
  })

  it('列：基础为等宽伸缩 + 12px 内边距；cols 1–12 / auto / true 映射到百分比', () => {
    expect(gridCss).toMatch(
      /\.vt-col\s*\{[^}]*width:\s*100%;[^}]*padding:\s*calc\(var\(--vt-grid-gutter\) \/ 2\);[^}]*flex-basis:\s*0;[^}]*flex-grow:\s*1;[^}]*max-width:\s*100%;/s
    )
    const percentages: Record<number, string> = {
      1: '8.3333333333%',
      2: '16.6666666667%',
      3: '25%',
      4: '33.3333333333%',
      5: '41.6666666667%',
      6: '50%',
      7: '58.3333333333%',
      8: '66.6666666667%',
      9: '75%',
      10: '83.3333333333%',
      11: '91.6666666667%',
      12: '100%'
    }
    for (const [span, pct] of Object.entries(percentages)) {
      expect(gridCss).toMatch(
        new RegExp(
          `\\.vt-col\\[data-cols=['"]${span}['"]\\]\\s*\\{\\s*flex:\\s*0 0 ${pct.replace('.', '\\.')};\\s*max-width:\\s*${pct.replace('.', '\\.')};?\\s*\\}`
        )
      )
    }
    expect(gridCss).toMatch(
      /\.vt-col\[data-cols=['"]auto['"]\]\s*\{\s*flex:\s*0 0 auto;\s*width:\s*auto;\s*max-width:\s*100%;?\s*\}/
    )
    expect(gridCss).toMatch(
      /\.vt-col\[data-cols=['"]true['"]\]\s*\{\s*flex-basis:\s*0;\s*flex-grow:\s*1;\s*max-width:\s*100%;?\s*\}/
    )
  })

  it('列：断点 sm / md / lg / xl 依次在 600 / 960 / 1280 / 1920px 生效', () => {
    const breakpoints: Array<[string, number]> = [
      ['sm', 600],
      ['md', 960],
      ['lg', 1280],
      ['xl', 1920]
    ]
    for (const [bp, minWidth] of breakpoints) {
      const block = mediaBlock(minWidth)
      expect(block, bp).toContain(`.vt-col[data-${bp}='true']`)
      expect(block, bp).toContain(`.vt-col[data-${bp}='auto']`)
      expect(block, bp).toContain(`.vt-col[data-${bp}='6']`)
      expect(block, bp).toContain(`.vt-col[data-offset-${bp}='0']`)
      expect(block, bp).toContain(`.vt-col[data-offset-${bp}='8']`)
      expect(block, bp).toContain(`.vt-col[data-order-${bp}='first']`)
      expect(block, bp).toContain(`.vt-col[data-order-${bp}='2']`)
      expect(block, bp).toContain(`.vt-col[data-order-${bp}='last']`)
    }
    // md=6 生效时覆盖基础宽度
    expect(mediaBlock(960)).toMatch(
      /\.vt-col\[data-md=['"]6['"]\]\s*\{\s*flex:\s*0 0 50%;\s*max-width:\s*50%;?\s*\}/
    )
    // sm、lg、xl 同样支持 auto / true
    expect(mediaBlock(600)).toMatch(
      /\.vt-col\[data-sm=['"]auto['"]\]\s*\{\s*flex:\s*0 0 auto;\s*width:\s*auto;\s*max-width:\s*100%;?\s*\}/
    )
    expect(mediaBlock(600)).toMatch(
      /\.vt-col\[data-sm=['"]true['"]\]\s*\{\s*flex-basis:\s*0;\s*flex-grow:\s*1;\s*max-width:\s*100%;?\s*\}/
    )
  })

  it('列：offset 0–11 用 margin-inline-start 百分比；order 取值与 align-self 映射正确', () => {
    const offsetPct: Record<number, string> = {
      0: '0',
      1: '8.3333333333%',
      2: '16.6666666667%',
      3: '25%',
      4: '33.3333333333%',
      5: '41.6666666667%',
      6: '50%',
      7: '58.3333333333%',
      8: '66.6666666667%',
      9: '75%',
      10: '83.3333333333%',
      11: '91.6666666667%'
    }
    for (const [n, pct] of Object.entries(offsetPct)) {
      expect(gridCss).toMatch(
        new RegExp(
          `\\.vt-col\\[data-offset=['"]${n}['"]\\]\\s*\\{\\s*margin-inline-start:\\s*${pct.replace('.', '\\.')};?\\s*\\}`
        )
      )
    }
    expect(gridCss).toMatch(/\.vt-col\[data-order=['"]first['"]\]\s*\{\s*order:\s*-1;?\s*\}/)
    expect(gridCss).toMatch(/\.vt-col\[data-order=['"]0['"]\]\s*\{\s*order:\s*0;?\s*\}/)
    expect(gridCss).toMatch(/\.vt-col\[data-order=['"]12['"]\]\s*\{\s*order:\s*12;?\s*\}/)
    expect(gridCss).toMatch(/\.vt-col\[data-order=['"]last['"]\]\s*\{\s*order:\s*13;?\s*\}/)
    const alignSelf: Array<[string, string]> = [
      ['auto', 'auto'],
      ['start', 'flex-start'],
      ['end', 'flex-end'],
      ['center', 'center'],
      ['baseline', 'baseline'],
      ['stretch', 'stretch']
    ]
    for (const [value, css] of alignSelf) {
      expect(gridCss).toMatch(
        new RegExp(
          `\\.vt-col\\[data-align-self=['"]${value}['"]\\]\\s*\\{\\s*align-self:\\s*${css};?\\s*\\}`
        )
      )
    }
  })

  it('VtSpacer 撑满剩余空间', () => {
    expect(gridCss).toMatch(/\.vt-spacer\s*\{\s*flex-grow:\s*1;?\s*\}/)
  })
})

describe('栅格 SSR hydration', () => {
  async function hydrateCleanly(render: () => VNodeChild): Promise<string[]> {
    const App = { render }
    const html = await renderToString(createSSRApp(App))
    const container = document.createElement('div')
    container.innerHTML = html
    document.body.appendChild(container)
    const warns: string[] = []
    const app = createSSRApp(App)
    app.config.warnHandler = (msg) => {
      warns.push(msg)
    }
    app.mount(container)
    await nextTick()
    app.unmount()
    container.remove()
    return warns
  }

  it('嵌套 Container / Row / Col / Spacer（含空插槽）hydrate 无 mismatch', async () => {
    const warns = await hydrateCleanly(() =>
      h(VtContainer, { fluid: true }, () =>
        h(VtRow, { dense: true }, () => [
          h(VtCol, { cols: 12, md: 6, orderMd: 2 }, () => 'A'),
          h(VtCol, { cols: 12, md: 6, orderMd: 1 }, () => 'B'),
          h(VtSpacer)
        ])
      )
    )
    expect(warns).toEqual([])
  })
})
