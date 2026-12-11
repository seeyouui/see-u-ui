import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeFab from '../../uni_modules/see-u-ui/components/see-fab/see-fab.vue'

describe('SeeFab', () => {
  it('renders default floating button with a11y role', () => {
    const wrapper = mount(SeeFab)
    const root = wrapper.find('.see-fab')
    expect(root.exists()).toBe(true)
    expect(root.attributes('role')).toBe('button')
    expect(root.attributes('aria-label')).toBe('悬浮按钮')
    expect(root.classes()).toContain('see-fab--primary')
    expect(root.classes()).toContain('see-fab--circle')
    expect(root.text()).toContain('+')
  })

  it('applies position offsets for right-bottom by default', () => {
    const wrapper = mount(SeeFab)
    const style = wrapper.find('.see-fab').attributes('style') || ''
    expect(style).toContain('right: 20px')
    expect(style).toContain('bottom: 20px')
  })

  it('supports text, type and left-bottom position', () => {
    const wrapper = mount(SeeFab, {
      props: { icon: '✎', text: '反馈', type: 'success', position: 'left-bottom' }
    })
    const root = wrapper.find('.see-fab')
    expect(root.classes()).toContain('see-fab--success')
    expect(root.classes()).toContain('see-fab--with-text')
    expect(root.attributes('aria-label')).toBe('反馈')
    const style = root.attributes('style') || ''
    expect(style).toContain('left: 20px')
    expect(style).toContain('bottom: 20px')
  })

  it('emits onClick and respects isDisabled', async () => {
    const wrapper = mount(SeeFab)
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeTruthy()

    const disabled = mount(SeeFab, { props: { isDisabled: true } })
    await disabled.trigger('tap')
    expect(disabled.emitted('onClick')).toBeFalsy()
    expect(disabled.find('.see-fab').attributes('aria-disabled')).toBe('true')
  })

  it('honors explicit offsets over position defaults', () => {
    const wrapper = mount(SeeFab, { props: { right: 12, bottom: 48 } })
    const style = wrapper.find('.see-fab').attributes('style') || ''
    expect(style).toContain('right: 12px')
    expect(style).toContain('bottom: 48px')
  })
})
