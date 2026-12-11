import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeAddressEdit from '../../uni_modules/see-u-ui/components/see-address-edit/see-address-edit.vue'

describe('SeeAddressEdit', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('renders form fields and save button', () => {
    const wrapper = mount(SeeAddressEdit, {
      props: {
        modelValue: {
          name: '张三',
          tel: '13800138000',
          areaText: '浙江省 杭州市 西湖区',
          addressDetail: '文三路'
        }
      },
      global: {
        stubs: {
          'see-switch': true
        }
      }
    })
    expect(wrapper.find('.see-address-edit').exists()).toBe(true)
    expect(wrapper.find('.see-address-edit__btn--save').exists()).toBe(true)
    expect(wrapper.text()).toContain('浙江省 杭州市 西湖区')
    expect((wrapper.find('.see-address-edit__textarea').element as HTMLTextAreaElement).value).toBe('文三路')
  })

  it('emits onClickArea when area row tapped', async () => {
    const wrapper = mount(SeeAddressEdit, {
      props: { modelValue: { name: 'A', tel: '13800138000' } },
      global: { stubs: { 'see-switch': true } }
    })
    await wrapper.find('.see-address-edit__cell--clickable').trigger('tap')
    expect(wrapper.emitted('onClickArea')).toBeTruthy()
  })

  it('validates and emits onValidateError when name empty', async () => {
    const wrapper = mount(SeeAddressEdit, {
      props: {
        modelValue: { name: '', tel: '13800138000', areaText: '浙江', addressDetail: '路' },
        isShowArea: true,
        isShowDetail: true
      },
      global: { stubs: { 'see-switch': true } }
    })
    await wrapper.find('.see-address-edit__btn--save').trigger('tap')
    expect(wrapper.emitted('onValidateError')).toBeTruthy()
    expect(wrapper.emitted('onSave')).toBeFalsy()
  })

  it('emits onSave when valid', async () => {
    const wrapper = mount(SeeAddressEdit, {
      props: {
        modelValue: {
          name: '张三',
          tel: '13800138000',
          areaText: '浙江省 杭州市 西湖区',
          addressDetail: '文三路 1 号',
          isDefault: true
        }
      },
      global: { stubs: { 'see-switch': true } }
    })
    await wrapper.find('.see-address-edit__btn--save').trigger('tap')
    await nextTick()
    expect(wrapper.emitted('onSave')?.[0]?.[0]).toMatchObject({
      name: '张三',
      tel: '13800138000'
    })
  })

  it('shows delete button and emits onDelete', async () => {
    const wrapper = mount(SeeAddressEdit, {
      props: {
        modelValue: { name: '李四', tel: '13900139000', areaText: '南京', addressDetail: '路' },
        isShowDelete: true
      },
      global: { stubs: { 'see-switch': true } }
    })
    expect(wrapper.find('.see-address-edit__btn--delete').exists()).toBe(true)
    await wrapper.find('.see-address-edit__btn--delete').trigger('tap')
    expect(wrapper.emitted('onDelete')).toBeTruthy()
  })
})
