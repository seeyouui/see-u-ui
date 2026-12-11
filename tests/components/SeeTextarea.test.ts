import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTextarea from '../../uni_modules/see-u-ui/components/see-textarea/see-textarea.vue'

describe('SeeTextarea', () => {
  it('renders textarea root', () => {
    const wrapper = mount(SeeTextarea, { props: { modelValue: 'hello', placeholder: '请输入' } })
    expect(wrapper.find('.see-textarea').exists()).toBe(true)
    expect(wrapper.find('.see-textarea__inner').exists()).toBe(true)
  })

  it('shows word limit', () => {
    const wrapper = mount(SeeTextarea, {
      props: { modelValue: 'ab', maxlength: 10, isShowWordLimit: true }
    })
    expect(wrapper.find('.see-textarea__word-count').text()).toContain('2/10')
  })

  it('clears value when clear clicked', async () => {
    const wrapper = mount(SeeTextarea, {
      props: { modelValue: 'text', isClearable: true }
    })
    const clear = wrapper.find('.see-textarea__clear')
    expect(clear.exists()).toBe(true)
    await clear.trigger('click')
    expect(wrapper.emitted('onClear')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
  })

  it('marks over limit class', () => {
    const wrapper = mount(SeeTextarea, {
      props: { modelValue: '12345', maxlength: 3, isShowWordLimit: true }
    })
    expect(wrapper.find('.see-textarea__word-count').classes()).toContain('is-over')
  })

  it('applies disabled class', () => {
    const wrapper = mount(SeeTextarea, { props: { isDisabled: true } })
    expect(wrapper.classes().join(' ') + wrapper.html()).toMatch(/disabled|is-disabled/)
  })

  it('hides clear when empty', () => {
    const wrapper = mount(SeeTextarea, { props: { modelValue: '', isClearable: true } })
    expect(wrapper.find('.see-textarea__clear').exists()).toBe(false)
  })
})
