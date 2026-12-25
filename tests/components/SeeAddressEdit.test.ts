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

describe('SeeAddressEdit regressions', () => {
  const valid = { name: '张三', tel: '13800138000', areaText: '浙江省 杭州市 西湖区', addressDetail: '文三路 1 号' }
  const stubs = { global: { stubs: { 'see-switch': true } } }
  const pressKey = async (el: Element, key: string, extra: Record<string, unknown> = {}) => {
    const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra })
    el.dispatchEvent(ev)
    await nextTick()
    return ev
  }

  it('makes the area row, save and delete buttons focusable and removes a disabled save button from the tab order', () => {
    const w = mount(SeeAddressEdit, { props: { modelValue: valid, isShowDelete: true }, ...stubs })
    const area = w.find('.see-address-edit__cell--clickable')
    expect(area.attributes('tabindex')).toBe('0')
    expect(area.attributes('aria-label')).toBe('浙江省 杭州市 西湖区')
    expect(w.find('.see-address-edit__btn--save').attributes('tabindex')).toBe('0')
    expect(w.find('.see-address-edit__btn--delete').attributes('tabindex')).toBe('0')
    const d = mount(SeeAddressEdit, { props: { modelValue: valid, isDisableSave: true }, ...stubs })
    expect(d.find('.see-address-edit__btn--save').attributes('tabindex')).toBe('-1')
    const empty = mount(SeeAddressEdit, { props: {}, ...stubs })
    expect(empty.find('.see-address-edit__cell--clickable').attributes('aria-label')).toBeTruthy()
  })

  it('opens the area picker and saves or deletes with Enter or Space, preventing the Space default', async () => {
    const w = mount(SeeAddressEdit, { props: { modelValue: valid, isShowDelete: true }, ...stubs })
    await pressKey(w.find('.see-address-edit__cell--clickable').element, 'Enter')
    expect(w.emitted('onClickArea')).toHaveLength(1)
    const ev = await pressKey(w.find('.see-address-edit__btn--save').element, ' ')
    expect(ev.defaultPrevented).toBe(true)
    expect(w.emitted('onSave')).toHaveLength(1)
    await pressKey(w.find('.see-address-edit__btn--delete').element, 'Enter')
    expect(w.emitted('onDelete')).toHaveLength(1)
    await pressKey(w.find('.see-address-edit__btn--delete').element, 'a')
    expect(w.emitted('onDelete')).toHaveLength(1)
  })

  it('ignores repeated activation keys and does not save from the keyboard when saving is disabled', async () => {
    const w = mount(SeeAddressEdit, { props: { modelValue: valid, isShowDelete: true }, ...stubs })
    await pressKey(w.find('.see-address-edit__btn--save').element, 'Enter', { repeat: true })
    await pressKey(w.find('.see-address-edit__btn--delete').element, ' ', { repeat: true })
    await pressKey(w.find('.see-address-edit__cell--clickable').element, 'Enter', { repeat: true })
    expect(w.emitted('onSave')).toBeUndefined()
    expect(w.emitted('onDelete')).toBeUndefined()
    expect(w.emitted('onClickArea')).toBeUndefined()
    const d = mount(SeeAddressEdit, { props: { modelValue: valid, isDisableSave: true }, ...stubs })
    await pressKey(d.find('.see-address-edit__btn--save').element, 'Enter')
    expect(d.emitted('onSave')).toBeUndefined()
  })

  it('treats a null or non-object modelValue as an empty address', () => {
    for (const mv of [null, 'abc', 5, [], true]) {
      const w = mount(SeeAddressEdit, { props: { modelValue: mv } as never, ...stubs })
      expect((w.vm as any).getValues(), String(mv)).toMatchObject({ name: '', tel: '', areaText: '', postalCode: '' })
    }
  })

  it('validates numeric name, tel, detail and postal code without throwing', () => {
    const w = mount(SeeAddressEdit, {
      props: {
        modelValue: { name: 123, tel: 13800138000, areaText: '浙江', addressDetail: 9, postalCode: 310000 },
        isShowPostal: true
      } as never,
      ...stubs
    })
    expect((w.vm as any).validate()).toBeNull()
    expect((w.vm as any).getValues()).toMatchObject({ name: '123', tel: '13800138000', addressDetail: '9', postalCode: '310000' })
    const bad = mount(SeeAddressEdit, { props: { modelValue: { ...valid, name: { a: 1 } } } as never, ...stubs })
    expect(typeof (bad.vm as any).validate()).toBe('string')
  })

  it('rejects whitespace-only name, detail and area, and accepts a tel containing spaces', async () => {
    const name = mount(SeeAddressEdit, { props: { modelValue: { ...valid, name: '   ' } }, ...stubs })
    expect(typeof (name.vm as any).validate()).toBe('string')
    const detail = mount(SeeAddressEdit, { props: { modelValue: { ...valid, addressDetail: '  \n ' } }, ...stubs })
    expect(typeof (detail.vm as any).validate()).toBe('string')
    const area = mount(SeeAddressEdit, { props: { modelValue: { ...valid, areaText: '   ' } }, ...stubs })
    expect(typeof (area.vm as any).validate()).toBe('string')
    const tel = mount(SeeAddressEdit, { props: { modelValue: { ...valid, tel: '138 0013 8000' } }, ...stubs })
    expect((tel.vm as any).validate()).toBeNull()
    const blankTel = mount(SeeAddressEdit, { props: { modelValue: { ...valid, tel: '   ' } }, ...stubs })
    await blankTel.find('.see-address-edit__btn--save').trigger('tap')
    expect(blankTel.emitted('onValidateError')).toHaveLength(1)
  })

  it('validates the postal code only when the postal field is shown and filled', async () => {
    for (const postalCode of ['12345', '1234567', 'abcdef', '31000a']) {
      const w = mount(SeeAddressEdit, { props: { modelValue: { ...valid, postalCode }, isShowPostal: true }, ...stubs })
      await w.find('.see-address-edit__btn--save').trigger('tap')
      expect(w.emitted('onValidateError'), postalCode).toHaveLength(1)
      expect(w.emitted('onSave'), postalCode).toBeUndefined()
    }
    for (const postalCode of ['', '   ', '310000']) {
      const w = mount(SeeAddressEdit, { props: { modelValue: { ...valid, postalCode }, isShowPostal: true }, ...stubs })
      expect((w.vm as any).validate(), postalCode).toBeNull()
    }
    const hidden = mount(SeeAddressEdit, { props: { modelValue: { ...valid, postalCode: 'abc' } }, ...stubs })
    expect((hidden.vm as any).validate()).toBeNull()
  })
})
