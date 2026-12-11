import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTag from '../../uni_modules/see-u-ui/components/see-tag/see-tag.vue'

describe('SeeTag', () => {
  it('renders slot content and default type class', () => {
    const wrapper = mount(SeeTag, { slots: { default: '标签' } })
    expect(wrapper.text()).toContain('标签')
    expect(wrapper.classes().join(' ')).toContain('see-tag--default')
  })

  it('applies type / size / effect classes', () => {
    const wrapper = mount(SeeTag, {
      props: { type: 'primary', size: 'large', effect: 'dark' },
      slots: { default: 'P' }
    })
    const cls = wrapper.classes().join(' ')
    expect(cls).toContain('see-tag--primary')
    expect(cls).toContain('see-tag--large')
    expect(cls).toContain('see-tag--dark')
  })

  it('supports round / mark / hit modifiers', () => {
    const wrapper = mount(SeeTag, {
      props: { round: true, mark: true, hit: true },
      slots: { default: 'M' }
    })
    const cls = wrapper.classes().join(' ')
    expect(cls).toContain('is-round')
    expect(cls).toContain('is-mark')
    expect(cls).toContain('is-hit')
  })

  it('emits onClick', async () => {
    const wrapper = mount(SeeTag, { slots: { default: 'C' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('onClick')).toBeTruthy()
  })

  it('shows close icon and emits onClose when closable', async () => {
    const wrapper = mount(SeeTag, {
      props: { closable: true },
      slots: { default: 'X' }
    })
    expect(wrapper.find('.see-tag__close').exists()).toBe(true)
    await wrapper.find('.see-tag__close').trigger('click')
    expect(wrapper.emitted('onClose')).toBeTruthy()
  })

  it('adds disabled class', () => {
    const wrapper = mount(SeeTag, {
      props: { isDisabled: true },
      slots: { default: 'D' }
    })
    expect(wrapper.classes().join(' ')).toContain('is-disabled')
  })
})
