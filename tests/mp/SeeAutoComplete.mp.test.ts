import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeAutoComplete from '../../uni_modules/see-u-ui/components/see-auto-complete/see-auto-complete.vue'

describe('SeeAutoComplete (MP-WEIXIN)', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('opens on focus, filters options, and selects on tap', async () => {
    const wrapper = mount(SeeAutoComplete, {
      props: {
        modelValue: 'uni',
        options: ['uni-app', 'Vue 3']
      }
    })
    await wrapper.find('.see-auto-complete__input').trigger('focus')
    const opts = wrapper.findAll('.see-auto-complete__option')
    expect(opts).toHaveLength(1)
    await opts[0].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('uni-app')
    expect(wrapper.emitted('onSelect')?.[0]?.[0]).toEqual({ value: 'uni-app', label: 'uni-app' })
    wrapper.unmount()
  })

  it('reads detail.value from the mini program input event and emits onChange', async () => {
    const wrapper = mount(SeeAutoComplete, { props: { modelValue: '', options: ['微信', '支付宝', 'WeChat'] } })
    const input = wrapper.find('.see-auto-complete__input')
    await input.trigger('focus')
    await input.trigger('input', { detail: { value: '微' } })
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('微')
    expect(wrapper.emitted('onChange')?.[0]?.[0]).toBe('微')
    await wrapper.setProps({ modelValue: '微' })
    const opts = wrapper.findAll('.see-auto-complete__option')
    expect(opts).toHaveLength(1)
    expect(opts[0].text()).toBe('微信')
    wrapper.unmount()
  })

  it('confirm selects the keyboard active option only when one is active', async () => {
    const wrapper = mount(SeeAutoComplete, { props: { modelValue: '', options: ['A1', 'A2'] } })
    const input = wrapper.find('.see-auto-complete__input')
    await input.trigger('focus')
    await input.trigger('confirm')
    expect(wrapper.emitted('onSelect')).toBeUndefined()
    expect(wrapper.find('.see-auto-complete__panel').exists()).toBe(false)
    wrapper.unmount()
  })

  it('does not open or emit when disabled, and ignores disabled options on tap', async () => {
    const disabled = mount(SeeAutoComplete, { props: { modelValue: 'a', options: ['ab'], isDisabled: true } })
    await disabled.find('.see-auto-complete__input').trigger('focus')
    expect(disabled.find('.see-auto-complete__panel').exists()).toBe(false)
    ;(disabled.vm as unknown as { open: () => void }).open()
    await nextTick()
    expect(disabled.find('.see-auto-complete__panel').exists()).toBe(false)
    disabled.unmount()

    const wrapper = mount(SeeAutoComplete, {
      props: { modelValue: '', options: [{ value: 'Locked', isDisabled: true }, { value: 'Free' }] }
    })
    await wrapper.find('.see-auto-complete__input').trigger('focus')
    const opts = wrapper.findAll('.see-auto-complete__option')
    expect(opts[0].attributes('aria-disabled')).toBe('true')
    await opts[0].trigger('tap')
    expect(wrapper.emitted('onSelect')).toBeUndefined()
    expect(wrapper.find('.see-auto-complete__panel').exists()).toBe(true)
    await opts[1].trigger('tap')
    expect(wrapper.emitted('onSelect')?.[0]?.[0]).toEqual({ value: 'Free', label: 'Free' })
    wrapper.unmount()
  })

  it('expose open() after blur is not closed by the pending blur timer', async () => {
    vi.useFakeTimers()
    const wrapper = mount(SeeAutoComplete, { props: { modelValue: '', options: ['MP'] } })
    const input = wrapper.find('.see-auto-complete__input')
    await input.trigger('focus')
    await input.trigger('blur')
    ;(wrapper.vm as unknown as { open: () => void }).open()
    await nextTick()
    vi.advanceTimersByTime(300)
    await nextTick()
    expect(wrapper.find('.see-auto-complete__panel').exists()).toBe(true)
    wrapper.unmount()
  })

  it('debounced async suggestions resolve, and a pending debounce is cancelled on unmount', async () => {
    vi.useFakeTimers()
    const fetcher = vi.fn(async (q: string) => [{ value: q + '-mp' }])
    const wrapper = mount(SeeAutoComplete, {
      props: { modelValue: 'q', fetchSuggestions: fetcher, debounce: 50 }
    })
    await wrapper.find('.see-auto-complete__input').trigger('focus')
    // 防抖期间尚未请求，面板先展示空态
    expect(fetcher).not.toHaveBeenCalled()
    expect(wrapper.find('.see-auto-complete__option').exists()).toBe(false)
    await vi.advanceTimersByTimeAsync(50)
    await nextTick()
    expect(fetcher).toHaveBeenCalledWith('q')
    expect(wrapper.find('.see-auto-complete__option').text()).toBe('q-mp')

    await wrapper.find('.see-auto-complete__input').trigger('input', { detail: { value: 'qq' } })
    wrapper.unmount()
    await vi.advanceTimersByTimeAsync(200)
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it('combobox exposes aria-expanded and the input aria-label', async () => {
    const wrapper = mount(SeeAutoComplete, {
      props: { modelValue: '', options: ['A'], ariaLabel: '搜索城市', isTriggerOnFocus: false }
    })
    const input = wrapper.find('.see-auto-complete__input')
    expect(input.attributes('role')).toBe('combobox')
    expect(input.attributes('aria-label')).toBe('搜索城市')
    expect(input.attributes('aria-expanded')).toBe('false')
    await input.trigger('focus')
    expect(wrapper.find('.see-auto-complete__panel').exists()).toBe(false)
    await input.trigger('input', { detail: { value: 'A' } })
    expect(input.attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('.see-auto-complete__panel').attributes('role')).toBe('listbox')
    wrapper.unmount()
  })
})
