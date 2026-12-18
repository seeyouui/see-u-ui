import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeLicensePlate from '../../uni_modules/see-u-ui/components/see-license-plate/see-license-plate.vue'

describe('SeeLicensePlate', () => {
  it('renders 7 chars + separator dot, uppercases and ignores spaces', () => {
    const wrapper = mount(SeeLicensePlate, { props: { modelValue: '沪a 12345' } })
    const chars = wrapper.findAll('.see-license-plate__char').map((c) => c.text())
    expect(chars).toEqual(['沪', 'A', '1', '2', '3', '4', '5'])
    expect(wrapper.find('.see-license-plate__dot').exists()).toBe(true)
    const vm = wrapper.vm as unknown as { isComplete: boolean; maxLength: number }
    expect(vm.isComplete).toBe(true)
    expect(vm.maxLength).toBe(7)
  })

  it('cell click reports char index, skipping the dot', async () => {
    const wrapper = mount(SeeLicensePlate, { props: { modelValue: '', isActive: true, activeIndex: 3 } })
    const cells = wrapper.findAll('.see-license-plate__cell')
    expect(cells).toHaveLength(8)
    await cells[0].trigger('tap')
    await cells[4].trigger('tap')
    expect(wrapper.emitted('onCellClick')?.[0]?.[0]).toBe(0)
    expect(wrapper.emitted('onCellClick')?.[1]?.[0]).toBe(3)
    await cells[2].trigger('tap')
    expect(wrapper.emitted('onCellClick')).toHaveLength(2)
    expect(cells[4].classes()).toContain('see-license-plate__cell--active')
  })

  it('new energy adds 8th cell; toggling off trims to 7', async () => {
    const wrapper = mount(SeeLicensePlate, { props: { modelValue: '京AD12345', isNewEnergy: true, isNewEnergyToggle: true } })
    expect(wrapper.findAll('.see-license-plate__cell')).toHaveLength(9)
    expect((wrapper.vm as unknown as { maxLength: number }).maxLength).toBe(8)
    await wrapper.find('.see-license-plate__toggle').trigger('tap')
    expect(wrapper.emitted('update:isNewEnergy')?.[0]?.[0]).toBe(false)
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('京AD1234')
  })

  it('disabled ignores cell clicks', async () => {
    const wrapper = mount(SeeLicensePlate, { props: { isDisabled: true } })
    await wrapper.findAll('.see-license-plate__cell')[0].trigger('tap')
    expect(wrapper.emitted('onCellClick')).toBeUndefined()
  })
})
