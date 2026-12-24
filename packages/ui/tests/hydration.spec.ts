import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick, type VNodeChild } from 'vue'
import { renderToString } from 'vue/server-renderer'
import {
  VtBtn,
  VtBtnToggle,
  VtCheckbox,
  VtFormField,
  VtRadioGroup,
  VtSlideGroup,
  VtSlideGroupItem,
  VtTextField
} from '../src'

/**
 * 回归：Primitive 模板里的 `<slot />` 占位曾给 `<input>` 这类空元素带上注释子节点，
 * 服务端不输出 children、客户端 vdom 有 → hydrate 报 children mismatch。
 * 这里把「SSR 输出 → 客户端 hydrate」跑一遍，要求没有 Vue warning 也没有 console.error。
 */
async function hydrateCleanly(render: () => VNodeChild): Promise<string[]> {
  const App = { render }
  const html = await renderToString(createSSRApp(App))
  const container = document.createElement('div')
  container.id = 'app'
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

afterEach(() => {
  vi.restoreAllMocks()
})

describe('SSR hydration（Wave A 表单控件）', () => {
  it('VtTextField：空元素 <input> 不带子节点，hydrate 无 mismatch', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(await hydrateCleanly(() => h(VtTextField, { placeholder: 'x' }))).toEqual([])
    expect(
      await hydrateCleanly(() => h(VtTextField, { defaultValue: 'liang@example.com' }))
    ).toEqual([])
    expect(errorSpy).not.toHaveBeenCalled()
  })

  it('VtTextField：label / hint / counter / 图标插槽在两端一致', async () => {
    const warns = await hydrateCleanly(() =>
      h(
        VtTextField,
        {
          label: '邮箱',
          hint: '用于接收通知',
          counter: 20,
          clearable: true,
          prependInnerIcon: 'tabler-search',
          defaultValue: 'liang@example.com'
        },
        {}
      )
    )
    expect(warns).toEqual([])
  })

  it('VtFormField + VtTextField：label / description / error 的 id 关联在两端一致', async () => {
    const warns = await hydrateCleanly(() =>
      h(VtFormField, { label: '邮箱', description: '用于通知', error: '格式不正确' }, () =>
        h(VtTextField, { type: 'email' })
      )
    )
    expect(warns).toEqual([])
  })

  it('VtCheckbox：label 插槽与独立半选状态在两端一致', async () => {
    const warns = await hydrateCleanly(() =>
      h(
        VtCheckbox,
        { indeterminate: true, name: 'agree', label: '同意条款' },
        {
          label: ({ label }: { label: string }) => h('span', label)
        }
      )
    )
    expect(warns).toEqual([])
  })

  it('VtRadioGroup：options 便利写法', async () => {
    const warns = await hydrateCleanly(() =>
      h(VtRadioGroup, {
        direction: 'horizontal',
        defaultValue: 'pro',
        options: [
          { label: '基础版', value: 'basic' },
          { label: '专业版', value: 'pro' }
        ]
      })
    )
    expect(warns).toEqual([])
  })

  it('VtBtn：loading + append-icon 插槽', async () => {
    const warns = await hydrateCleanly(() =>
      h(VtBtn, { loading: true, appendIcon: 'tabler-chevron-down' }, () => '提交')
    )
    expect(warns).toEqual([])
  })

  it('VtBtnToggle + VtBtn：选中态与 value 属性两端一致', async () => {
    const warns = await hydrateCleanly(() =>
      h(VtBtnToggle, { modelValue: 'b', 'aria-label': '视图' }, () => [
        h(VtBtn, { value: 'a' }, () => 'A'),
        h(VtBtn, { value: 'b' }, () => 'B')
      ])
    )
    expect(warns).toEqual([])
  })

  it('VtSlideGroup + VtSlideGroupItem：showArrows 与选中项两端一致', async () => {
    const warns = await hydrateCleanly(() =>
      h(VtSlideGroup, { modelValue: 0, showArrows: true, 'aria-label': '步骤' }, () => [
        h(
          VtSlideGroupItem,
          { value: 0 },
          {
            default: ({ isSelected }: { isSelected: boolean }) =>
              h('button', { type: 'button' }, isSelected ? 'A' : 'B')
          }
        )
      ])
    )
    expect(warns).toEqual([])
  })
})
