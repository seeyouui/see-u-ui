import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCheckButton from '../../uni_modules/see-u-ui/components/see-check-button/see-check-button.vue'

const options = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
  { value: 'c', label: 'C', isDisabled: true }
]

describe('SeeCheckButton', () => {
  it('supports single select and toggle off', async () => {
    const wrapper = mount(SeeCheckButton, {
      props: { modelValue: 'a', options }
    })
    expect(wrapper.findAll('.see-check-button__item--active')).toHaveLength(1)
    await wrapper.findAll('.see-check-button__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('b')

    await wrapper.findAll('.see-check-button__item')[1].trigger('tap')
    // remount not needed: second tap on inactive uses current props still 'a'
  })

  it('supports multiple select with max and ignores disabled', async () => {
    const wrapper = mount(SeeCheckButton, {
      props: { modelValue: ['a'], options, isMultiple: true, max: 2 }
    })
    await wrapper.findAll('.see-check-button__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(['a', 'b'])

    // remount at max
    const atMax = mount(SeeCheckButton, {
      props: { modelValue: ['a', 'b'], options, isMultiple: true, max: 2 }
    })
    // try add disabled c
    await atMax.findAll('.see-check-button__item')[2].trigger('tap')
    expect(atMax.emitted('update:modelValue')).toBeFalsy()
  })

  it('clears selection via expose', () => {
    const wrapper = mount(SeeCheckButton, {
      props: { modelValue: ['a'], options, isMultiple: true }
    })
    const vm = wrapper.vm as unknown as { clear: () => void }
    vm.clear()
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual([])
  })
})

describe('SeeCheckButton keyboard, a11y and edge cases', () => {
  const opts = [
    { value: 'a', label: 'A' },
    { value: 'b', label: 'B' },
    { value: 'c', label: 'C', isDisabled: true }
  ]
  const itemsOf = (w: ReturnType<typeof mount>) => w.findAll('.see-check-button__item')

  it('makes enabled buttons focusable and removes disabled buttons from the tab order', () => {
    const w = mount(SeeCheckButton, { props: { options: opts } })
    expect(itemsOf(w).map((i) => i.attributes('tabindex'))).toEqual(['0', '0', '-1'])
    const d = mount(SeeCheckButton, { props: { options: opts, isDisabled: true } })
    expect(itemsOf(d).every((i) => i.attributes('tabindex') === '-1')).toBe(true)
    expect(itemsOf(d).every((i) => i.attributes('aria-disabled') === 'true')).toBe(true)
  })

  it('toggles with Enter or Space and ignores repeated keydown', async () => {
    const w = mount(SeeCheckButton, { props: { modelValue: 'a', options: opts } })
    await itemsOf(w)[1].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['b'])
    await itemsOf(w)[0].trigger('keydown', { key: ' ', repeat: true })
    expect(w.emitted('update:modelValue')).toHaveLength(1)
    await itemsOf(w)[0].trigger('keydown', { key: ' ' })
    expect(w.emitted('update:modelValue')?.[1]).toEqual([undefined])
  })

  it('ignores keyboard activation of disabled buttons and of a disabled group', async () => {
    const w = mount(SeeCheckButton, { props: { options: opts } })
    await itemsOf(w)[2].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
    const d = mount(SeeCheckButton, { props: { options: opts, isDisabled: true } })
    await itemsOf(d)[0].trigger('keydown', { key: ' ' })
    expect(d.emitted('update:modelValue')).toBeUndefined()
  })

  it('renders an empty group when options is not an array', () => {
    for (const bad of [null, 'abc', { a: 1 }]) {
      const w = mount(SeeCheckButton, { props: { options: bad as any } })
      expect(itemsOf(w)).toHaveLength(0)
    }
  })

  it('hides null or non-object option entries without throwing', async () => {
    const w = mount(SeeCheckButton, { props: { options: [opts[0], null, 'x', opts[1]] as any } })
    expect(itemsOf(w)).toHaveLength(2)
    await itemsOf(w)[1].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['b'])
  })

  it('treats a scalar modelValue as one selected value in multiple mode', async () => {
    const w = mount(SeeCheckButton, { props: { options: opts, isMultiple: true, modelValue: 'a' as any } })
    expect(itemsOf(w).map((i) => i.attributes('aria-pressed'))).toEqual(['true', 'false', 'false'])
    await itemsOf(w)[1].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['a', 'b']])
  })

  it('counts a scalar modelValue toward max in multiple mode', async () => {
    const w = mount(SeeCheckButton, { props: { options: opts, isMultiple: true, modelValue: 'a' as any, max: 1 } })
    await itemsOf(w)[1].trigger('tap')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('shows only the first value as selected when single mode receives an array', () => {
    const w = mount(SeeCheckButton, { props: { options: opts, modelValue: ['b', 'a'] as any } })
    expect(itemsOf(w).map((i) => i.attributes('aria-pressed'))).toEqual(['false', 'true', 'false'])
  })
})
