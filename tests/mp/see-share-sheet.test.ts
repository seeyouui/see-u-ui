/**
 * SeeShareSheet 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端选项选择、禁用选项、取消按钮、按钮语义与 tabindex、非数组 options、
 * null 选项与 null 行、非法 columnNum，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeShareSheet from '../../uni_modules/see-u-ui/components/see-share-sheet/see-share-sheet.vue'

const list = [
  { name: 'A', value: 'a' },
  { name: 'B', value: 'b', isDisabled: true },
  { name: 'C', value: 'c' }
]
const open = async (props: Record<string, unknown>) => {
  document.body.innerHTML = ''
  const w = mount(SeeShareSheet, { props: { show: true, ...props }, attachTo: document.body })
  await nextTick()
  await nextTick()
  return w
}
const opts = () => Array.from(document.body.querySelectorAll('.see-share-sheet__option')) as HTMLElement[]
const tapOpt = async (w: ReturnType<typeof mount>, i: number) => {
  await w.findAll('.see-share-sheet__option')[i].trigger('tap')
  await nextTick()
}
const rows = () =>
  Array.from(document.body.querySelectorAll('.see-share-sheet__row')).map((r) => r.querySelectorAll('.see-share-sheet__option').length)

describe('SeeShareSheet (MP-WEIXIN)', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('点击可用选项触发 onSelect 并关闭', async () => {
    const w = await open({ options: list })
    await tapOpt(w, 2)
    expect(w.emitted('onSelect')?.[0]?.[1]).toBe(2)
    expect(w.emitted('update:show')?.some((e) => e[0] === false)).toBe(true)
    w.unmount()
  })

  it('禁用选项不响应点击', async () => {
    const w = await open({ options: list })
    await tapOpt(w, 1)
    expect(w.emitted('onSelect')).toBeUndefined()
    w.unmount()
  })

  it('点击取消按钮触发 onCancel', async () => {
    const w = await open({ options: list })
    await w.find('.see-share-sheet__cancel').trigger('tap')
    await nextTick()
    expect(w.emitted('onCancel')).toBeTruthy()
    w.unmount()
  })

  it('选项与取消按钮具有 button 语义，禁用选项移出 Tab 顺序', async () => {
    const w = await open({ options: list })
    expect(opts().map((o) => o.getAttribute('role'))).toEqual(['button', 'button', 'button'])
    expect(opts().map((o) => o.getAttribute('tabindex'))).toEqual(['0', '-1', '0'])
    expect((document.body.querySelector('.see-share-sheet__cancel') as HTMLElement).getAttribute('tabindex')).toBe('0')
    w.unmount()
  })

  it('options 非数组时不渲染选项', async () => {
    for (const bad of [null, 'abc']) {
      const w = await open({ options: bad })
      expect(opts()).toHaveLength(0)
      w.unmount()
    }
  })

  it('多行 options 中的 null 选项与 null 行被忽略，后续索引保持不变', async () => {
    const w = await open({ options: [[{ name: 'a' }, null], null, [{ name: 'b' }]] })
    expect(opts()).toHaveLength(2)
    await tapOpt(w, 1)
    expect(w.emitted('onSelect')?.[0]?.[1]).toBe(2)
    w.unmount()
  })

  it('columnNum 非法时回退为每行 4 个', async () => {
    const w = await open({ options: ['a', 'b', 'c', 'd', 'e'].map((name) => ({ name })), columnNum: NaN })
    expect(rows()).toEqual([4, 1])
    w.unmount()
  })

  it('小程序端不处理键盘事件', async () => {
    const w = await open({ options: list })
    opts()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await nextTick()
    expect(w.emitted('onSelect')).toBeUndefined()
    w.unmount()
  })
})
