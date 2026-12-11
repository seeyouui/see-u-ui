import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeContactEdit from '../../uni_modules/see-u-ui/components/see-contact-edit/see-contact-edit.vue'

describe('SeeContactEdit', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('renders fields and save button', () => {
    const wrapper = mount(SeeContactEdit, {
      props: { modelValue: { name: '张三', tel: '13800138000' } },
      global: { stubs: { 'see-switch': true } }
    })
    expect(wrapper.find('.see-contact-edit').exists()).toBe(true)
    expect(wrapper.find('.see-contact-edit__btn--save').exists()).toBe(true)
  })

  it('emits onValidateError when name empty', async () => {
    const wrapper = mount(SeeContactEdit, {
      props: { modelValue: { name: '', tel: '13800138000' } },
      global: { stubs: { 'see-switch': true } }
    })
    await wrapper.find('.see-contact-edit__btn--save').trigger('tap')
    expect(wrapper.emitted('onValidateError')).toBeTruthy()
    expect(wrapper.emitted('onSave')).toBeFalsy()
  })

  it('emits onSave when valid', async () => {
    const wrapper = mount(SeeContactEdit, {
      props: { modelValue: { name: '张三', tel: '13800138000', isDefault: true } },
      global: { stubs: { 'see-switch': true } }
    })
    await wrapper.find('.see-contact-edit__btn--save').trigger('tap')
    await nextTick()
    expect(wrapper.emitted('onSave')?.[0]?.[0]).toMatchObject({ name: '张三', tel: '13800138000' })
  })

  it('shows delete and emits onDelete', async () => {
    const wrapper = mount(SeeContactEdit, {
      props: { modelValue: { name: '李四', tel: '13900139000' }, isShowDelete: true },
      global: { stubs: { 'see-switch': true } }
    })
    await wrapper.find('.see-contact-edit__btn--delete').trigger('tap')
    expect(wrapper.emitted('onDelete')).toBeTruthy()
  })
})
