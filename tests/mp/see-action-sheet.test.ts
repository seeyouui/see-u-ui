/**
 * SeeActionSheet 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端选项选择、禁用 / 加载中选项、取消按钮、按钮语义、非数组 actions、
 * null 选项，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeActionSheet from '../../uni_modules/see-u-ui/components/see-action-sheet/see-action-sheet.vue'

const list = [{ name: 'A' }, { name: 'B', isDisabled: true }, { name: 'C', loading: true }, { name: 'D' }]
const open = async (props: Record<string, unknown>) => {
  document.body.innerHTML = ''
  const w = mount(SeeActionSheet, { props: { show: true, ...props }, attachTo: document.body })
  await nextTick()
  await nextTick()
  return w
}
const items = () => Array.from(document.body.querySelectorAll('.see-action-sheet__item')) as HTMLElement[]

describe('SeeActionSheet (MP-WEIXIN)', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('点击可用选项触发 onSelect 并关闭', async () => {
    const w = await open({ actions: list })
    items()[3].click()
    await nextTick()
    expect(w.emitted('onSelect')?.[0]?.[1]).toBe(3)
    expect(w.emitted('update:show')?.some((e) => e[0] === false)).toBe(true)
    w.unmount()
  })

  it('禁用与加载中的选项不响应点击', async () => {
    const w = await open({ actions: list })
    items()[1].click()
    items()[2].click()
    await nextTick()
    expect(w.emitted('onSelect')).toBeUndefined()
    w.unmount()
  })

  it('点击取消按钮触发 onCancel', async () => {
    const w = await open({ actions: list })
    ;(document.body.querySelector('.see-action-sheet__cancel') as HTMLElement).click()
    await nextTick()
    expect(w.emitted('onCancel')).toBeTruthy()
    w.unmount()
  })

  it('选项与取消按钮具有 button 语义，禁用与加载中选项移出 Tab 顺序', async () => {
    const w = await open({ actions: list })
    expect(items().map((i) => i.getAttribute('role'))).toEqual(['button', 'button', 'button', 'button'])
    expect(items().map((i) => i.getAttribute('tabindex'))).toEqual(['0', '-1', '-1', '0'])
    expect((document.body.querySelector('.see-action-sheet__cancel') as HTMLElement).getAttribute('role')).toBe('button')
    w.unmount()
  })

  it('actions 非数组时不渲染选项', async () => {
    for (const bad of [null, 'abc']) {
      const w = await open({ actions: bad })
      expect(items()).toHaveLength(0)
      w.unmount()
    }
  })

  it('null 与非对象选项被隐藏，后续索引保持不变', async () => {
    const w = await open({ actions: [null, { name: 'ok' }] })
    expect(items()).toHaveLength(1)
    items()[0].click()
    await nextTick()
    expect(w.emitted('onSelect')?.[0]?.[1]).toBe(1)
    w.unmount()
  })

  it('小程序端不处理键盘事件', async () => {
    const w = await open({ actions: list })
    items()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await nextTick()
    expect(w.emitted('onSelect')).toBeUndefined()
    w.unmount()
  })
})
