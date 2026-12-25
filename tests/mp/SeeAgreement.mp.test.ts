import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeAgreement from '../../uni_modules/see-u-ui/components/see-agreement/see-agreement.vue'

const links = [{ text: '《用户协议》' }, { text: '《隐私政策》', value: '/privacy' }]

describe('SeeAgreement (MP-WEIXIN)', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('toggles and emits link click', async () => {
    const wrapper = mount(SeeAgreement, { props: { modelValue: false, links: [{ text: 'Terms' }] } })
    await wrapper.find('.see-agreement__box').trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe(true)
    await wrapper.find('.see-agreement__link').trigger('tap')
    expect(wrapper.emitted('onLinkClick')).toHaveLength(1)
    wrapper.unmount()
  })

  it('unchecks a checked row from the suffix text and applies checkedColor', async () => {
    const wrapper = mount(SeeAgreement, {
      props: { modelValue: true, links, suffix: '。', checkedColor: '#ff0000' }
    })
    const box = wrapper.find('.see-agreement__box')
    expect(box.classes()).toContain('see-agreement__box--checked')
    expect(box.attributes('style')).toContain('background: rgb(255, 0, 0)')
    expect(wrapper.find('.see-agreement__suffix').text()).toBe('。')
    await wrapper.find('.see-agreement__suffix').trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe(false)
    expect(wrapper.emitted('onChange')?.[0]?.[0]).toBe(false)
    wrapper.unmount()
  })

  it('renders separators between links and reports the tapped link index', async () => {
    const wrapper = mount(SeeAgreement, { props: { modelValue: false, links, separator: '|' } })
    const seps = wrapper.findAll('.see-agreement__sep')
    expect(seps).toHaveLength(1)
    expect(seps[0].text()).toBe('|')
    await wrapper.findAll('.see-agreement__link')[1].trigger('tap')
    expect(wrapper.emitted('onLinkClick')?.[0]).toEqual([links[1], 1])
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })

  it('disabled row ignores taps on box, prefix and suffix but still emits link clicks', async () => {
    const wrapper = mount(SeeAgreement, {
      props: { modelValue: false, links, suffix: '。', isDisabled: true }
    })
    expect(wrapper.find('.see-agreement__box').attributes('aria-disabled')).toBe('true')
    expect(wrapper.find('.see-agreement__box').attributes('tabindex')).toBe('-1')
    await wrapper.find('.see-agreement__box').trigger('tap')
    await wrapper.find('.see-agreement__prefix').trigger('tap')
    await wrapper.find('.see-agreement__suffix').trigger('tap')
    ;(wrapper.vm as unknown as { toggle: () => void }).toggle()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await wrapper.find('.see-agreement__link').trigger('tap')
    expect(wrapper.emitted('onLinkClick')).toHaveLength(1)
    wrapper.unmount()
  })

  it('shake expose adds the shake class after 20ms and removes it after 500ms', async () => {
    vi.useFakeTimers()
    const wrapper = mount(SeeAgreement, { props: { modelValue: false, links } })
    ;(wrapper.vm as unknown as { shake: () => void }).shake()
    expect(wrapper.classes()).not.toContain('see-agreement--shake')
    await vi.advanceTimersByTimeAsync(20)
    expect(wrapper.classes()).toContain('see-agreement--shake')
    await vi.advanceTimersByTimeAsync(500)
    expect(wrapper.classes()).not.toContain('see-agreement--shake')
    wrapper.unmount()
  })

  it('clears the pending outer shake timer on unmount and ignores shake after unmount', async () => {
    vi.useFakeTimers()
    const wrapper = mount(SeeAgreement, { props: { modelValue: false, links } })
    const vm = wrapper.vm as unknown as { shake: () => void }
    vm.shake()
    expect(vi.getTimerCount()).toBe(1)
    wrapper.unmount()
    expect(vi.getTimerCount()).toBe(0)
    vm.shake()
    expect(vi.getTimerCount()).toBe(0)
    await vi.advanceTimersByTimeAsync(1000)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('uses aria-label override, otherwise joins prefix, links and suffix', async () => {
    const custom = mount(SeeAgreement, { props: { links, ariaLabel: '同意协议' } })
    expect(custom.find('.see-agreement__box').attributes('aria-label')).toBe('同意协议')
    custom.unmount()
    const wrapper = mount(SeeAgreement, { props: { links, prefix: '同意', suffix: '条款' } })
    expect(wrapper.find('.see-agreement__box').attributes('aria-label')).toBe('同意 《用户协议》 《隐私政策》 条款')
    expect(wrapper.find('.see-agreement__box').attributes('aria-checked')).toBe('false')
    await nextTick()
    wrapper.unmount()
  })
})
