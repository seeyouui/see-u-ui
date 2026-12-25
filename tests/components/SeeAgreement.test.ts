import { describe, it, expect, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeAgreement from '../../uni_modules/see-u-ui/components/see-agreement/see-agreement.vue'

const links = [{ text: '《用户协议》' }, { text: '《隐私政策》', value: '/privacy' }]

describe('SeeAgreement', () => {
  it('toggles v-model and emits onChange', async () => {
    const wrapper = mount(SeeAgreement, { props: { modelValue: false, links } })
    expect(wrapper.findAll('.see-agreement__link')).toHaveLength(2)
    await wrapper.find('.see-agreement__box').trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe(true)
    expect(wrapper.emitted('onChange')?.[0]?.[0]).toBe(true)

    await wrapper.setProps({ modelValue: true })
    expect(wrapper.find('.see-agreement__box--checked').exists()).toBe(true)
    await wrapper.find('.see-agreement__prefix').trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[1]?.[0]).toBe(false)
  })

  it('emits onLinkClick without toggling', async () => {
    const wrapper = mount(SeeAgreement, { props: { modelValue: false, links } })
    await wrapper.findAll('.see-agreement__link')[1].trigger('tap')
    expect(wrapper.emitted('onLinkClick')?.[0]).toEqual([links[1], 1])
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('does not toggle when disabled; shake expose toggles shake class', async () => {
    const wrapper = mount(SeeAgreement, { props: { modelValue: false, links, isDisabled: true } })
    await wrapper.find('.see-agreement__box').trigger('tap')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    ;(wrapper.vm as unknown as { shake: () => void }).shake()
    await new Promise((r) => setTimeout(r, 40))
    expect(wrapper.classes()).toContain('see-agreement--shake')
    wrapper.unmount()
  })

  it('is keyboard focusable and toggles with Space and Enter', async () => {
    const wrapper = mount(SeeAgreement, { props: { modelValue: false, links } })
    const box = wrapper.find('.see-agreement__box')
    expect(box.attributes('tabindex')).toBe('0')
    expect(box.attributes('role')).toBe('checkbox')
    await box.trigger('keydown', { key: ' ' })
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe(true)
    expect(wrapper.emitted('onChange')?.[0]?.[0]).toBe(true)

    await wrapper.setProps({ modelValue: true })
    expect(box.attributes('aria-checked')).toBe('true')
    await box.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.[1]?.[0]).toBe(false)
    await box.trigger('keydown', { key: 'a' })
    expect(wrapper.emitted('update:modelValue')).toHaveLength(2)
    wrapper.unmount()
  })

  it('removes the checkbox from tab order and ignores keys when disabled', async () => {
    const wrapper = mount(SeeAgreement, { props: { modelValue: false, links, isDisabled: true } })
    const box = wrapper.find('.see-agreement__box')
    expect(box.attributes('tabindex')).toBe('-1')
    expect(box.attributes('aria-disabled')).toBe('true')
    await box.trigger('keydown', { key: ' ' })
    await box.trigger('keydown', { key: 'Enter' })
    await wrapper.find('.see-agreement__prefix').trigger('tap')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })

  it('restarts shake on repeated calls and ends the shake class after 520ms', async () => {
    vi.useFakeTimers()
    const wrapper = mount(SeeAgreement, { props: { modelValue: false, links } })
    const vm = wrapper.vm as unknown as { shake: () => void }
    vm.shake()
    await vi.advanceTimersByTimeAsync(20)
    expect(wrapper.classes()).toContain('see-agreement--shake')
    await vi.advanceTimersByTimeAsync(300)
    vm.shake()
    await nextTick()
    expect(wrapper.classes()).not.toContain('see-agreement--shake')
    await vi.advanceTimersByTimeAsync(20)
    expect(wrapper.classes()).toContain('see-agreement--shake')
    await vi.advanceTimersByTimeAsync(200)
    // 第一次 shake 的结束定时器已被取消，重新开始后仍在抖动
    expect(wrapper.classes()).toContain('see-agreement--shake')
    await vi.advanceTimersByTimeAsync(300)
    expect(wrapper.classes()).not.toContain('see-agreement--shake')
    expect(vi.getTimerCount()).toBe(0)
    wrapper.unmount()
    vi.useRealTimers()
  })

  it('clears nested shake timers on unmount and ignores shake afterwards', async () => {
    vi.useFakeTimers()
    const wrapper = mount(SeeAgreement, { props: { modelValue: false, links } })
    const vm = wrapper.vm as unknown as { shake: () => void }
    vm.shake()
    await vi.advanceTimersByTimeAsync(20)
    expect(vi.getTimerCount()).toBe(1)
    wrapper.unmount()
    expect(vi.getTimerCount()).toBe(0)
    vm.shake()
    expect(vi.getTimerCount()).toBe(0)
    vi.useRealTimers()
  })
})
