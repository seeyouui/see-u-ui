import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeRate from '../../uni_modules/see-u-ui/components/see-rate/see-rate.vue'

describe('SeeRate', () => {
  it('renders slider role and stars', () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 3, count: 5 } })
    expect(wrapper.attributes('role')).toBe('slider')
    expect(wrapper.findAll('.see-rate__item')).toHaveLength(5)
  })

  it('emits onChange when star clicked', async () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 0, count: 5 } })
    const rights = wrapper.findAll('.see-rate__half--right')
    await rights[2].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe(3)
    expect(wrapper.emitted('onChange')?.[0]?.[0]).toBe(3)
  })

  it('supports half star', async () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 0, allowHalf: true, count: 5 } })
    const lefts = wrapper.findAll('.see-rate__half--left')
    await lefts[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe(1.5)
  })

  it('does not emit when disabled', async () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 2, isDisabled: true } })
    await wrapper.findAll('.see-rate__half--right')[3].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('does not emit when readonly', async () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 2, isReadonly: true } })
    await wrapper.findAll('.see-rate__half--right')[3].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('sets aria-valuenow', () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 4, count: 5 } })
    expect(wrapper.attributes('aria-valuenow') || wrapper.attributes('aria-valuetext')).toBeTruthy()
  })
})

describe('SeeRate keyboard and a11y', () => {
  const lastValue = (w: ReturnType<typeof mount>) => w.emitted('update:modelValue')?.at(-1)?.[0]

  it('is focusable when interactive and removed from tab order when disabled or readonly', () => {
    expect(mount(SeeRate, { props: { modelValue: 2 } }).attributes('tabindex')).toBe('0')
    expect(mount(SeeRate, { props: { modelValue: 2, isDisabled: true } }).attributes('tabindex')).toBe('-1')
    expect(mount(SeeRate, { props: { modelValue: 2, isReadonly: true } }).attributes('tabindex')).toBe('-1')
  })

  it('hides decorative half hit areas from assistive tech', () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 1, allowHalf: true } })
    const halves = wrapper.findAll('.see-rate__half')
    expect(halves.length).toBe(10)
    for (const half of halves) {
      expect(half.attributes('aria-hidden')).toBe('true')
      expect(half.attributes('role')).toBeUndefined()
    }
  })

  it('increases and decreases by one star with arrow keys', async () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 2, count: 5 } })
    await wrapper.trigger('keydown', { key: 'ArrowRight' })
    expect(lastValue(wrapper)).toBe(3)
    await wrapper.setProps({ modelValue: 3 })
    await wrapper.trigger('keydown', { key: 'ArrowDown' })
    expect(lastValue(wrapper)).toBe(2)
    await wrapper.setProps({ modelValue: 2 })
    await wrapper.trigger('keydown', { key: 'ArrowUp' })
    expect(lastValue(wrapper)).toBe(3)
    await wrapper.setProps({ modelValue: 3 })
    await wrapper.trigger('keydown', { key: 'ArrowLeft' })
    expect(lastValue(wrapper)).toBe(2)
    expect(wrapper.emitted('onChange')?.length).toBe(4)
  })

  it('steps by half a star when allowHalf is set', async () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 1.5, allowHalf: true } })
    await wrapper.trigger('keydown', { key: 'ArrowRight' })
    expect(lastValue(wrapper)).toBe(2)
    await wrapper.setProps({ modelValue: 2 })
    await wrapper.trigger('keydown', { key: 'ArrowLeft' })
    expect(lastValue(wrapper)).toBe(1.5)
  })

  it('snaps an off-step value to the next step', async () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 1.5, allowHalf: false } })
    await wrapper.trigger('keydown', { key: 'ArrowRight' })
    expect(lastValue(wrapper)).toBe(2)
    await wrapper.trigger('keydown', { key: 'ArrowLeft' })
    expect(lastValue(wrapper)).toBe(1)
  })

  it('clamps at 0 and count, Home clears and End sets full score', async () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 5, count: 5 } })
    await wrapper.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await wrapper.trigger('keydown', { key: 'Home' })
    expect(lastValue(wrapper)).toBe(0)
    await wrapper.setProps({ modelValue: 0 })
    await wrapper.trigger('keydown', { key: 'ArrowLeft' })
    expect(wrapper.emitted('update:modelValue')?.length).toBe(1)
    await wrapper.trigger('keydown', { key: 'End' })
    expect(lastValue(wrapper)).toBe(5)
  })

  it('treats an invalid model value as 0 for keyboard steps', async () => {
    const wrapper = mount(SeeRate, { props: { modelValue: Number.NaN, count: 5 } })
    await wrapper.trigger('keydown', { key: 'ArrowRight' })
    expect(lastValue(wrapper)).toBe(1)
  })

  it('ignores keyboard when disabled or readonly', async () => {
    const disabled = mount(SeeRate, { props: { modelValue: 2, isDisabled: true } })
    await disabled.trigger('keydown', { key: 'ArrowRight' })
    expect(disabled.emitted('update:modelValue')).toBeUndefined()
    const readonly = mount(SeeRate, { props: { modelValue: 2, isReadonly: true } })
    await readonly.trigger('keydown', { key: 'End' })
    expect(readonly.emitted('update:modelValue')).toBeUndefined()
  })

  it('ignores unrelated keys', async () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 2 } })
    await wrapper.trigger('keydown', { key: 'a' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
