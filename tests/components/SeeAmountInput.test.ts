import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import SeeAmountInput from '../../uni_modules/see-u-ui/components/see-amount-input/see-amount-input.vue'

const KeyboardStub = defineComponent({
  name: 'SeeNumberKeyboard',
  props: {
    show: { type: Boolean, default: false },
    modelValue: { type: String, default: '' },
    mode: { type: String, default: 'number' },
    title: { type: String, default: '' },
    maxLength: { type: Number, default: 0 }
  },
  emits: ['update:show', 'update:modelValue', 'onInput', 'onDelete', 'onClose', 'onOpen', 'onClosed'],
  setup(props, { emit }) {
    return () =>
      props.show
        ? h('div', { class: 'stub-keyboard' }, [
            h('button', { class: 'k-1', onClick: () => emit('onInput', '1') }, '1'),
            h('button', { class: 'k-dot', onClick: () => emit('onInput', '.') }, '.'),
            h('button', { class: 'k-del', onClick: () => emit('onDelete') }, 'del'),
            h('button', { class: 'k-close', onClick: () => emit('onClose') }, 'done')
          ])
        : null
  }
})

describe('SeeAmountInput', () => {
  it('opens keyboard and appends digits/decimal with decimals limit', async () => {
    const wrapper = mount(SeeAmountInput, {
      props: { modelValue: '', decimals: 2, isClearable: true },
      global: { stubs: { SeeNumberKeyboard: KeyboardStub } }
    })
    await wrapper.find('.see-amount-input__field').trigger('tap')
    expect(wrapper.emitted('onFocus')).toHaveLength(1)
    await wrapper.find('.k-1').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('1')

    await wrapper.setProps({ modelValue: '1' })
    await wrapper.find('.k-dot').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[1]?.[0]).toBe('1.')

    await wrapper.setProps({ modelValue: '1.2' })
    await wrapper.find('.k-1').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[2]?.[0]).toBe('1.21')

    await wrapper.setProps({ modelValue: '1.21' })
    await wrapper.find('.k-1').trigger('click')
    // third decimal rejected — no new emit beyond previous
    expect(wrapper.emitted('update:modelValue')!.length).toBe(3)
  })

  it('deletes, clears, clamps max, and confirms on close', async () => {
    const wrapper = mount(SeeAmountInput, {
      props: { modelValue: '12', max: 10, isClearable: true },
      global: { stubs: { SeeNumberKeyboard: KeyboardStub } }
    })
    await wrapper.find('.see-amount-input__field').trigger('tap')
    await wrapper.find('.k-1').trigger('click')
    // 121 -> clamped to 10
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('10')

    await wrapper.setProps({ modelValue: '10' })
    await wrapper.find('.k-del').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[1]?.[0]).toBe('1')

    await wrapper.find('.see-amount-input__clear').trigger('tap')
    expect(wrapper.emitted('onClear')).toHaveLength(1)

    await wrapper.find('.k-close').trigger('click')
    expect(wrapper.emitted('onConfirm')).toHaveLength(1)
    await nextTick()
  })
})
