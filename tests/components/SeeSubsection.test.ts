import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSubsection from '../../uni_modules/see-u-ui/components/see-subsection/see-subsection.vue'

const defaultOptions = [
  { label: '选项一', value: 'one' },
  { label: '选项二', value: 'two' },
  { label: '选项三', value: 'three' }
]

describe('SeeSubsection', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('基础渲染', () => {
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: 'one', options: defaultOptions }
    })
    expect(wrapper.find('.see-subsection').exists()).toBe(true)
  })

  it('渲染选项文字', () => {
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: 'one', options: defaultOptions }
    })
    expect(wrapper.text()).toContain('选项一')
    expect(wrapper.text()).toContain('选项二')
    expect(wrapper.text()).toContain('选项三')
  })

  it('正确数量的选项', () => {
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: 'one', options: defaultOptions }
    })
    expect(wrapper.findAll('.see-subsection__item').length).toBe(3)
  })

  it('激活项有 active class', () => {
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: 'two', options: defaultOptions }
    })
    const items = wrapper.findAll('.see-subsection__item')
    expect(items[1].classes()).toContain('see-subsection__item--active')
    expect(items[0].classes()).not.toContain('see-subsection__item--active')
  })

  it('点击选项触发 onChange', async () => {
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: 'one', options: defaultOptions }
    })
    await wrapper.findAll('.see-subsection__item')[1].trigger('tap')
    expect(wrapper.emitted('onChange')).toBeTruthy()
    expect(wrapper.emitted('onChange')![0]).toEqual(['two', { label: '选项二', value: 'two' }])
  })

  it('点击选项触发 update:modelValue', async () => {
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: 'one', options: defaultOptions }
    })
    await wrapper.findAll('.see-subsection__item')[2].trigger('tap')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['three'])
  })

  it('点击当前选中的选项不触发 onChange', async () => {
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: 'one', options: defaultOptions }
    })
    await wrapper.findAll('.see-subsection__item')[0].trigger('tap')
    expect(wrapper.emitted('onChange')).toBeFalsy()
  })

  it('禁用选项不响应点击', async () => {
    const options = [
      { label: '选项一', value: 'one' },
      { label: '选项二', value: 'two', isDisabled: true }
    ]
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: 'one', options }
    })
    await wrapper.findAll('.see-subsection__item')[1].trigger('tap')
    expect(wrapper.emitted('onChange')).toBeFalsy()
  })

  it('全局禁用不响应点击', async () => {
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: 'one', options: defaultOptions, isDisabled: true }
    })
    await wrapper.findAll('.see-subsection__item')[1].trigger('tap')
    expect(wrapper.emitted('onChange')).toBeFalsy()
  })

  it('type=button 时应用 button 样式', () => {
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: 'one', options: defaultOptions, type: 'button' }
    })
    expect(wrapper.find('.see-subsection--button').exists()).toBe(true)
  })

  it('type=pill 时应用 pill 样式', () => {
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: 'one', options: defaultOptions, type: 'pill' }
    })
    expect(wrapper.find('.see-subsection--pill').exists()).toBe(true)
  })

  it('type=pill 时显示滑块', () => {
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: 'one', options: defaultOptions, type: 'pill' }
    })
    expect(wrapper.find('.see-subsection__slider').exists()).toBe(true)
  })

  it('size=small 应用小尺寸样式', () => {
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: 'one', options: defaultOptions, size: 'small' }
    })
    expect(wrapper.find('.see-subsection--small').exists()).toBe(true)
  })

  it('isFullWidth 应占满整行', () => {
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: 'one', options: defaultOptions, isFullWidth: true }
    })
    expect(wrapper.find('.see-subsection--full').exists()).toBe(true)
  })

  it('自定义 activeColor 应应用', () => {
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: 'one', options: defaultOptions, activeColor: '#ff0000' }
    })
    expect(wrapper.find('.see-subsection').exists()).toBe(true)
  })

  it('空选项列表不崩溃', () => {
    const wrapper = mount(SeeSubsection, {
      props: { modelValue: '', options: [] }
    })
    expect(wrapper.find('.see-subsection').exists()).toBe(true)
    expect(wrapper.findAll('.see-subsection__item').length).toBe(0)
  })
})

describe('SeeSubsection keyboard, a11y and edge cases', () => {
  const opts = [
    { label: 'A', value: 'a' },
    { label: 'B', value: 'b', isDisabled: true },
    { label: 'C', value: 'c' },
    { label: 'D', value: 'd' }
  ]
  const itemsOf = (w: ReturnType<typeof mount>) => w.findAll('.see-subsection__item')

  it('exposes tablist / tab roles with aria-selected and aria-disabled', () => {
    const w = mount(SeeSubsection, { props: { modelValue: 'a', options: opts } })
    expect(w.find('.see-subsection').attributes('role')).toBe('tablist')
    expect(itemsOf(w).map((i) => i.attributes('role'))).toEqual(['tab', 'tab', 'tab', 'tab'])
    expect(itemsOf(w).map((i) => i.attributes('aria-selected'))).toEqual(['true', 'false', 'false', 'false'])
    expect(itemsOf(w).map((i) => i.attributes('aria-disabled'))).toEqual(['false', 'true', 'false', 'false'])
    const d = mount(SeeSubsection, { props: { modelValue: 'a', options: opts, isDisabled: true } })
    expect(itemsOf(d).every((i) => i.attributes('aria-disabled') === 'true')).toBe(true)
  })

  it('uses a roving tabindex and removes disabled options from the tab order', () => {
    const w = mount(SeeSubsection, { props: { modelValue: 'c', options: opts } })
    expect(itemsOf(w).map((i) => i.attributes('tabindex'))).toEqual(['-1', '-1', '0', '-1'])
    const b = mount(SeeSubsection, { props: { modelValue: 'b', options: opts } })
    expect(itemsOf(b).map((i) => i.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
    const m = mount(SeeSubsection, { props: { modelValue: 'zzz', options: opts } })
    expect(itemsOf(m).map((i) => i.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
    const d = mount(SeeSubsection, { props: { modelValue: 'a', options: opts, isDisabled: true } })
    expect(itemsOf(d).every((i) => i.attributes('tabindex') === '-1')).toBe(true)
  })

  it('activates an option with Enter or Space and ignores repeated keydown', async () => {
    const w = mount(SeeSubsection, { props: { modelValue: 'a', options: opts } })
    await itemsOf(w)[2].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['c'])
    expect(w.emitted('onChange')?.[0]).toEqual(['c', opts[2]])
    await itemsOf(w)[3].trigger('keydown', { key: ' ', repeat: true })
    expect(w.emitted('update:modelValue')).toHaveLength(1)
    await itemsOf(w)[3].trigger('keydown', { key: ' ' })
    expect(w.emitted('update:modelValue')?.[1]).toEqual(['d'])
  })

  it('moves with Arrow keys, Home and End, skipping disabled options and wrapping around', async () => {
    const w = mount(SeeSubsection, { props: { modelValue: 'a', options: opts } })
    await itemsOf(w)[0].trigger('keydown', { key: 'ArrowRight' })
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['c'])
    await w.setProps({ modelValue: 'c' })
    await itemsOf(w)[2].trigger('keydown', { key: 'ArrowLeft' })
    expect(w.emitted('update:modelValue')?.[1]).toEqual(['a'])
    await w.setProps({ modelValue: 'a' })
    await itemsOf(w)[0].trigger('keydown', { key: 'ArrowLeft' })
    expect(w.emitted('update:modelValue')?.[2]).toEqual(['d'])
    await w.setProps({ modelValue: 'd' })
    await itemsOf(w)[3].trigger('keydown', { key: 'Home' })
    expect(w.emitted('update:modelValue')?.[3]).toEqual(['a'])
    await w.setProps({ modelValue: 'a' })
    await itemsOf(w)[0].trigger('keydown', { key: 'End' })
    expect(w.emitted('update:modelValue')?.[4]).toEqual(['d'])
  })

  it('ignores keyboard activation of disabled options and of a disabled group', async () => {
    const w = mount(SeeSubsection, { props: { modelValue: 'a', options: opts } })
    await itemsOf(w)[1].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
    const d = mount(SeeSubsection, { props: { modelValue: 'a', options: opts, isDisabled: true } })
    await itemsOf(d)[2].trigger('keydown', { key: 'Enter' })
    await itemsOf(d)[0].trigger('keydown', { key: 'ArrowRight' })
    expect(d.emitted('update:modelValue')).toBeUndefined()
  })

  it('renders an empty list when options is not an array', () => {
    for (const bad of [null, 'abc', { a: 1 }, 3]) {
      const w = mount(SeeSubsection, { props: { options: bad as any, type: 'pill' } })
      expect(itemsOf(w)).toHaveLength(0)
    }
  })

  it('hides null or non-object option entries without throwing', async () => {
    const w = mount(SeeSubsection, { props: { modelValue: 'a', options: [opts[0], null, 'x', opts[2]] as any } })
    expect(itemsOf(w)).toHaveLength(2)
    await itemsOf(w)[1].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['c'])
  })

  it('sizes the pill slider by the visible options when entries are hidden', () => {
    const w = mount(SeeSubsection, {
      props: { modelValue: 'c', options: [opts[0], null, opts[2], opts[3]] as any, type: 'pill' }
    })
    const style = w.find('.see-subsection__slider').attributes('style') || ''
    expect(style).toMatch(/(\/ 3\))|(0\.3333\d* \* \(100% - 8rpx\))/)
    expect(style).toContain('* 1)')
  })

  it('hides the pill slider when modelValue matches no option', () => {
    const w = mount(SeeSubsection, { props: { modelValue: 'zzz', options: opts, type: 'pill' } })
    expect(w.find('.see-subsection__slider').attributes('style') || '').toContain('display: none')
  })
})
