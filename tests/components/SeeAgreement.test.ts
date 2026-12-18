import { describe, it, expect } from 'vitest'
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
})
