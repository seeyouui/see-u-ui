import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeInputTag from '../../uni_modules/see-u-ui/components/see-input-tag/see-input-tag.vue'

describe('SeeInputTag', () => {
  it('renders initial tags and supports removing a tag', async () => {
    const wrapper = mount(SeeInputTag, {
      props: { modelValue: ['Vue', 'TypeScript'] }
    })
    expect(wrapper.findAll('.see-input-tag__item')).toHaveLength(2)
    await wrapper.findAll('.see-input-tag__remove')[0].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(['TypeScript'])
    expect(wrapper.emitted('onRemove')?.[0]?.[0]).toBe('Vue')
    expect(wrapper.emitted('onRemove')?.[0]?.[1]).toBe(0)
  })

  it('adds tag via confirm, delimiter, blur, and keyboard Enter/Backspace', async () => {
    const wrapper = mount(SeeInputTag, {
      props: { modelValue: ['Vue'], delimiter: ',', isSaveOnBlur: true }
    })
    const input = wrapper.find('.see-input-tag__input')

    // Delimiter split
    await input.trigger('input', { detail: { value: 'SCSS,Vite' } })
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(['Vue', 'SCSS'])

    // Confirm commits remaining text
    await input.trigger('confirm')
    expect(wrapper.emitted('onAdd')?.[1]?.[0]).toBe('Vite')

    // Enter key on H5
    await input.trigger('input', { detail: { value: 'Pinia' } })
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('onAdd')?.[2]?.[0]).toBe('Pinia')

    // Backspace on empty removes last tag
    await input.trigger('keydown', { key: 'Backspace' })
    expect(wrapper.emitted('onRemove')?.[0]?.[0]).toBe('Vue')
  })

  it('enforces max limit, deduplication, and custom validator', () => {
    const wrapper = mount(SeeInputTag, {
      props: {
        modelValue: ['Vue'],
        max: 2,
        isAllowDuplicate: false,
        validate: (v: string) => v.length >= 2
      }
    })
    const vm = wrapper.vm as unknown as { addTag: (s: string) => boolean }

    // Duplicate rejected
    expect(vm.addTag('Vue')).toBe(false)
    expect(wrapper.emitted('onDuplicate')?.[0]?.[0]).toBe('Vue')

    // Validator rejects short string
    expect(vm.addTag('a')).toBe(false)

    // Valid tag accepted
    expect(vm.addTag('TS')).toBe(true)
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(['Vue', 'TS'])
  })

  it('emits onExceed when already at max', () => {
    const wrapper = mount(SeeInputTag, {
      props: { modelValue: ['A', 'B'], max: 2 }
    })
    const vm = wrapper.vm as unknown as { addTag: (s: string) => boolean }
    expect(vm.addTag('C')).toBe(false)
    expect(wrapper.emitted('onExceed')?.[0]).toEqual(['C', 2])
  })

  it('renders available suggestions and supports clearable', async () => {
    const wrapper = mount(SeeInputTag, {
      props: {
        modelValue: ['Vue'],
        suggestions: ['Vue', 'SCSS', 'TS'],
        isClearable: true
      }
    })
    // 'Vue' filtered out since already selected
    const chips = wrapper.findAll('.see-input-tag__suggestion')
    expect(chips).toHaveLength(2)
    await chips[0].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(['Vue', 'SCSS'])

    // Clear all
    await wrapper.find('.see-input-tag__clear').trigger('tap')
    expect(wrapper.emitted('onClear')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')?.[1]?.[0]).toEqual([])
  })

  it('blocks edits when disabled or readonly', async () => {
    const disabled = mount(SeeInputTag, { props: { modelValue: ['A'], isDisabled: true } })
    expect(disabled.find('.see-input-tag__input').exists()).toBe(false)
    expect(disabled.find('.see-input-tag__remove').exists()).toBe(false)

    const readonly = mount(SeeInputTag, { props: { modelValue: ['A'], isReadonly: true } })
    expect(readonly.find('.see-input-tag__input').exists()).toBe(false)
    expect(readonly.find('.see-input-tag__remove').exists()).toBe(false)
  })
})
