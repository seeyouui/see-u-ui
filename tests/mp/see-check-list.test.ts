/**
 * SeeCheckList 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端多选 / 单选、max、禁用项、选项 tabindex、非数组 options、null 选项、
 * 单选 / 多选值类型不匹配、禁用 / 只读，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeCheckList from '../../uni_modules/see-u-ui/components/see-check-list/see-check-list.vue'

const options = [
  { value: 1, title: 'A' },
  { value: 2, title: 'B' },
  { value: 3, title: 'C', isDisabled: true },
  { value: 4, title: 'D' }
]
const tap = async (w: ReturnType<typeof mount>, i: number) => {
  await w.findAll('.see-cell')[i].trigger('click')
  await nextTick()
}
const checked = (w: ReturnType<typeof mount>) => w.findAll('.see-cell').map((c) => c.classes().includes('see-check-list__item--checked'))

describe('SeeCheckList (MP-WEIXIN)', () => {
  it('多选点击切换选中值', async () => {
    const w = mount(SeeCheckList, { props: { options, modelValue: [1] } })
    await tap(w, 1)
    expect(w.emitted('update:modelValue')?.[0]).toEqual([[1, 2]])
    await tap(w, 0)
    expect(w.emitted('update:modelValue')?.[1]).toEqual([[]])
  })

  it('单选点击替换选中值，max 限制新增', async () => {
    const s = mount(SeeCheckList, { props: { options, modelValue: 1, multiple: false } })
    await tap(s, 1)
    expect(s.emitted('update:modelValue')?.[0]).toEqual([2])
    const m = mount(SeeCheckList, { props: { options, modelValue: [1, 2], max: 2 } })
    await tap(m, 3)
    expect(m.emitted('update:modelValue')).toBeUndefined()
  })

  it('点击禁用项触发 onDisabledClick', async () => {
    const w = mount(SeeCheckList, { props: { options, modelValue: [] } })
    await tap(w, 2)
    expect(w.emitted('onDisabledClick')?.[0]?.[0]).toMatchObject({ value: 3 })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('选项使用 roving tabindex，禁用选项移出 Tab 顺序', () => {
    const w = mount(SeeCheckList, { props: { options, modelValue: [2] } })
    expect(w.findAll('.see-cell').map((c) => c.attributes('tabindex'))).toEqual(['-1', '0', '-1', '-1'])
  })

  it('options 非数组或含 null 选项时安全渲染', () => {
    const s = mount(SeeCheckList, { props: { options: 'ab' } as never })
    expect(s.findAll('.see-cell')).toHaveLength(0)
    const n = mount(SeeCheckList, { props: { options: [null, { value: 1, title: 'A' }] } as never })
    expect(n.findAll('.see-cell')).toHaveLength(1)
  })

  it('单选值误传数组、多选值误传标量时正确显示', async () => {
    const s = mount(SeeCheckList, { props: { options, modelValue: [2, 1], multiple: false } })
    expect(checked(s)).toEqual([false, true, false, false])
    const m = mount(SeeCheckList, { props: { options, modelValue: 1 } })
    await tap(m, 1)
    expect(m.emitted('update:modelValue')?.[0]).toEqual([[1, 2]])
  })

  it('禁用或只读时点击不改变选中值', async () => {
    for (const flag of ['isDisabled', 'isReadonly']) {
      const w = mount(SeeCheckList, { props: { options, modelValue: [1], [flag]: true } })
      await tap(w, 1)
      expect(w.emitted('update:modelValue')).toBeUndefined()
    }
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mount(SeeCheckList, { props: { options, modelValue: [1] } })
    w.findAll('.see-cell')[1].element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await nextTick()
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
