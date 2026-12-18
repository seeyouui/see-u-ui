import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import SeeNumberKeyboard from '../../uni_modules/see-u-ui/components/see-number-keyboard/see-number-keyboard.vue'

const PopupStub = defineComponent({
  name: 'SeePopup',
  props: {
    show: { type: Boolean, default: false },
    position: { type: String, default: 'bottom' },
    isRound: { type: Boolean, default: true },
    isSafeArea: { type: Boolean, default: true },
    isCloseOnClickOverlay: { type: Boolean, default: true }
  },
  emits: ['update:show', 'onOpen', 'onClose'],
  setup(props, { slots }) {
    return () => (props.show ? h('div', { class: 'stub-popup' }, slots.default ? slots.default() : []) : null)
  }
})

describe('SeeNumberKeyboard', () => {
  it('renders number mode keys and emits onInput / update:modelValue', async () => {
    const wrapper = mount(SeeNumberKeyboard, {
      props: { show: true, modelValue: '' },
      global: { stubs: { SeePopup: PopupStub } }
    })
    await nextTick()
    const keys = wrapper.findAll('.see-number-keyboard__key-text').map((n) => n.text())
    expect(keys).toContain('1')
    expect(keys).toContain('0')
    expect(wrapper.find('.see-number-keyboard__key--delete').exists()).toBe(true)

    await wrapper
      .findAll('.see-number-keyboard__key')
      .find((n) => n.text() === '1')!
      .trigger('tap')
    expect(wrapper.emitted('onInput')?.[0]?.[0]).toBe('1')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('1')
  })

  it('supports decimal mode and delete', async () => {
    const wrapper = mount(SeeNumberKeyboard, {
      props: { show: true, mode: 'decimal', modelValue: '12' },
      global: { stubs: { SeePopup: PopupStub } }
    })
    await nextTick()
    expect(wrapper.findAll('.see-number-keyboard__key-text').map((n) => n.text())).toContain('.')

    await wrapper.find('.see-number-keyboard__key--delete').trigger('tap')
    expect(wrapper.emitted('onDelete')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('1')
  })

  it('supports idcard X key and custom extra key', async () => {
    const idcard = mount(SeeNumberKeyboard, {
      props: { show: true, mode: 'idcard', modelValue: '' },
      global: { stubs: { SeePopup: PopupStub } }
    })
    await nextTick()
    await idcard
      .findAll('.see-number-keyboard__key')
      .find((n) => n.text() === 'X')!
      .trigger('tap')
    expect(idcard.emitted('onInput')?.[0]?.[0]).toBe('X')

    const custom = mount(SeeNumberKeyboard, {
      props: { show: true, mode: 'custom', extraKey: '.', extraKeyValue: '.', modelValue: '' },
      global: { stubs: { SeePopup: PopupStub } }
    })
    await nextTick()
    await custom.find('.see-number-keyboard__key--extra').trigger('tap')
    expect(custom.emitted('onInput')?.[0]?.[0]).toBe('.')
  })

  it('respects maxLength and close button', async () => {
    const wrapper = mount(SeeNumberKeyboard, {
      props: { show: true, modelValue: '12', maxLength: 2 },
      global: { stubs: { SeePopup: PopupStub } }
    })
    await nextTick()
    await wrapper
      .findAll('.see-number-keyboard__key')
      .find((n) => n.text() === '3')!
      .trigger('tap')
    expect(wrapper.emitted('onInput')).toBeFalsy()

    await wrapper.find('.see-number-keyboard__close').trigger('tap')
    expect(wrapper.emitted('update:show')?.[0]?.[0]).toBe(false)
    expect(wrapper.emitted('onClose')).toHaveLength(1)
  })
})
