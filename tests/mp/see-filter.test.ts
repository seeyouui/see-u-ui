/**
 * SeeFilter 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端单选 / 多选、重置、确认、关闭按钮与选项的 tabindex、非数组 groups、null 分组、
 * 非数组 options、null 选项、单选 / 多选值类型不匹配，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeFilter from '../../uni_modules/see-u-ui/components/see-filter/see-filter.vue'

const groups = [
  {
    name: 'brand',
    title: 'Brand',
    type: 'single',
    options: [
      { label: 'A', value: 'a' },
      { label: 'B', value: 'b' }
    ]
  },
  {
    name: 'tag',
    title: 'Tag',
    type: 'multiple',
    options: [
      { label: 'Hot', value: 'hot' },
      { label: 'New', value: 'new', isDisabled: true }
    ]
  }
]
const open = async (props: Record<string, unknown> = {}) => {
  const w = mount(SeeFilter, { props: { show: true, groups, ...props } as any, attachTo: document.body })
  await nextTick()
  await nextTick()
  return w
}
const q = (sel: string) => document.body.querySelector(sel) as HTMLElement | null
const qa = (sel: string) => Array.from(document.body.querySelectorAll(sel)) as HTMLElement[]
const tap = async (el: HTMLElement | null | undefined) => {
  el?.dispatchEvent(new Event('tap', { bubbles: true }))
  await nextTick()
}

describe('SeeFilter (MP-WEIXIN)', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('单选与多选点击后确认返回选中值', async () => {
    const w = await open()
    await tap(qa('.see-filter__option')[0])
    await tap(qa('.see-filter__option')[2])
    await tap(q('.see-filter__btn--confirm'))
    expect(w.emitted('onConfirm')?.[0]).toEqual([{ brand: 'a', tag: ['hot'] }])
    w.unmount()
  })

  it('重置清空草稿并触发 onReset，关闭按钮关闭面板', async () => {
    const w = await open({ modelValue: { brand: 'a', tag: ['hot'] } })
    await tap(q('.see-filter__btn--reset'))
    expect(w.emitted('onReset')?.[0]).toEqual([{ brand: null, tag: [] }])
    await tap(q('.see-filter__close'))
    expect(w.emitted('update:show')?.some((e) => e[0] === false)).toBe(true)
    w.unmount()
  })

  it('关闭按钮、可用选项、重置与确认可聚焦，禁用选项移出 Tab 顺序', async () => {
    const w = await open()
    expect(q('.see-filter__close')?.getAttribute('tabindex')).toBe('0')
    expect(qa('.see-filter__option').map((o) => o.getAttribute('tabindex'))).toEqual(['0', '0', '0', '-1'])
    expect(q('.see-filter__btn--reset')?.getAttribute('tabindex')).toBe('0')
    expect(q('.see-filter__btn--confirm')?.getAttribute('tabindex')).toBe('0')
    w.unmount()
  })

  it('groups 非数组、含 null 分组、options 非数组或含 null 选项时安全渲染', async () => {
    for (const bad of [null, 'abc']) {
      const w = await open({ groups: bad })
      expect(qa('.see-filter__group')).toHaveLength(0)
      await tap(q('.see-filter__btn--confirm'))
      expect(w.emitted('onConfirm')?.[0]).toEqual([{}])
      w.unmount()
      document.body.innerHTML = ''
    }
    const w = await open({
      groups: [null, { name: 'brand', title: 'Brand', options: [null, { label: 'A', value: 'a' }] }, { name: 'x', title: 'X', options: 'ab' }]
    })
    expect(qa('.see-filter__group')).toHaveLength(2)
    expect(qa('.see-filter__option').map((o) => o.textContent?.trim())).toEqual(['A'])
    w.unmount()
  })

  it('单选值误传数组、多选值误传标量时正确显示并确认', async () => {
    const w = await open({ modelValue: { brand: ['b', 'a'], tag: 'hot' } })
    expect(qa('.see-filter__option').map((o) => o.classList.contains('see-filter__option--active'))).toEqual([false, true, true, false])
    await tap(qa('.see-filter__option')[0])
    await tap(q('.see-filter__btn--confirm'))
    expect(w.emitted('onConfirm')?.[0]).toEqual([{ brand: 'a', tag: ['hot'] }])
    w.unmount()
  })

  it('小程序端不处理键盘事件', async () => {
    const w = await open()
    qa('.see-filter__option')[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await nextTick()
    expect(qa('.see-filter__option')[0].classList.contains('see-filter__option--active')).toBe(false)
    w.unmount()
  })
})
