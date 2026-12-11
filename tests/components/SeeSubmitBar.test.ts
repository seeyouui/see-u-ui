import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSubmitBar from '../../uni_modules/see-u-ui/components/see-submit-bar/see-submit-bar.vue'

const mountBar = (props: Record<string, unknown> = {}, slots: Record<string, string> = {}) =>
  mount(SeeSubmitBar, {
    props: props as never,
    slots,
    global: {
      stubs: {
        SeeButton: {
          name: 'SeeButton',
          props: ['title', 'type', 'isDisabled', 'loading'],
          emits: ['click'],
          template: '<button class="stub-btn" :disabled="isDisabled || loading" @click="$emit(\'click\')">{{ title }}</button>'
        }
      }
    }
  })

describe('SeeSubmitBar', () => {
  it('renders price parts and a11y region', () => {
    const wrapper = mountBar({ price: 30.5, decimalLength: 2 })
    const root = wrapper.find('.see-submit-bar')
    expect(root.attributes('role')).toBe('region')
    expect(wrapper.text()).toContain('合计')
    expect(wrapper.text()).toContain('¥')
    expect(wrapper.text()).toContain('30')
    expect(wrapper.text()).toContain('.50')
  })

  it('shows tip and emits onSubmit', async () => {
    const wrapper = mountBar({ tip: '不在配送范围', buttonText: '结算' })
    expect(wrapper.find('.see-submit-bar__tip').text()).toContain('不在配送范围')
    await wrapper.find('.stub-btn').trigger('click')
    expect(wrapper.emitted('onSubmit')).toBeTruthy()
  })

  it('does not submit when disabled or loading', async () => {
    const disabled = mountBar({ isDisabled: true })
    await disabled.find('.stub-btn').trigger('click')
    expect(disabled.emitted('onSubmit')).toBeFalsy()

    const loading = mountBar({ isLoading: true })
    await loading.find('.stub-btn').trigger('click')
    expect(loading.emitted('onSubmit')).toBeFalsy()
  })

  it('supports default and button slots', () => {
    const wrapper = mountBar(
      {},
      {
        default: '<text class="custom-left">自定义左侧</text>',
        button: '<text class="custom-btn">自定义按钮</text>'
      }
    )
    expect(wrapper.find('.custom-left').exists()).toBe(true)
    expect(wrapper.find('.custom-btn').exists()).toBe(true)
  })
})
