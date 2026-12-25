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

describe('SeeContactEdit regressions', () => {
  const valid = { name: '张三', tel: '13800138000' }
  const stubs = { global: { stubs: { 'see-switch': true } } }
  const pressKey = async (el: Element, key: string, extra: Record<string, unknown> = {}) => {
    const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra })
    el.dispatchEvent(ev)
    await nextTick()
    return ev
  }

  it('makes the save and delete buttons focusable and removes a disabled save button from the tab order', () => {
    const w = mount(SeeContactEdit, { props: { modelValue: valid, isShowDelete: true }, ...stubs })
    expect(w.find('.see-contact-edit__btn--save').attributes('tabindex')).toBe('0')
    expect(w.find('.see-contact-edit__btn--save').attributes('role')).toBe('button')
    expect(w.find('.see-contact-edit__btn--delete').attributes('tabindex')).toBe('0')
    const d = mount(SeeContactEdit, { props: { modelValue: valid, isDisableSave: true }, ...stubs })
    expect(d.find('.see-contact-edit__btn--save').attributes('tabindex')).toBe('-1')
  })

  it('saves or deletes with Enter or Space and prevents the Space default', async () => {
    const w = mount(SeeContactEdit, { props: { modelValue: valid, isShowDelete: true }, ...stubs })
    const ev = await pressKey(w.find('.see-contact-edit__btn--save').element, ' ')
    expect(ev.defaultPrevented).toBe(true)
    expect(w.emitted('onSave')).toHaveLength(1)
    await pressKey(w.find('.see-contact-edit__btn--delete').element, 'Enter')
    expect(w.emitted('onDelete')).toHaveLength(1)
    await pressKey(w.find('.see-contact-edit__btn--delete').element, 'a')
    expect(w.emitted('onDelete')).toHaveLength(1)
  })

  it('ignores repeated activation keys and does not save from the keyboard when saving is disabled', async () => {
    const w = mount(SeeContactEdit, { props: { modelValue: valid, isShowDelete: true }, ...stubs })
    await pressKey(w.find('.see-contact-edit__btn--save').element, 'Enter', { repeat: true })
    await pressKey(w.find('.see-contact-edit__btn--delete').element, ' ', { repeat: true })
    expect(w.emitted('onSave')).toBeUndefined()
    expect(w.emitted('onDelete')).toBeUndefined()
    await pressKey(w.find('.see-contact-edit__btn--save').element, 'Enter')
    expect(w.emitted('onSave')).toHaveLength(1)
    const d = mount(SeeContactEdit, { props: { modelValue: valid, isDisableSave: true }, ...stubs })
    await pressKey(d.find('.see-contact-edit__btn--save').element, 'Enter')
    await d.find('.see-contact-edit__btn--save').trigger('tap')
    expect(d.emitted('onSave')).toBeUndefined()
  })

  it('reports a validation error from the keyboard when the form is invalid', async () => {
    const w = mount(SeeContactEdit, { props: { modelValue: { name: '', tel: '' } }, ...stubs })
    await pressKey(w.find('.see-contact-edit__btn--save').element, 'Enter')
    expect(w.emitted('onValidateError')).toHaveLength(1)
    expect(w.emitted('onSave')).toBeUndefined()
  })

  it('treats a null or non-object modelValue as an empty contact', () => {
    for (const mv of [null, 'abc', 5, [], true]) {
      const w = mount(SeeContactEdit, { props: { modelValue: mv } as never, ...stubs })
      expect((w.vm as any).getValues(), String(mv)).toMatchObject({ name: '', tel: '', isDefault: false })
    }
  })

  it('validates a numeric name and tel without throwing', () => {
    const w = mount(SeeContactEdit, { props: { modelValue: { name: 123, tel: 13800138000 } } as never, ...stubs })
    expect((w.vm as any).validate()).toBeNull()
    expect((w.vm as any).getValues()).toMatchObject({ name: '123', tel: '13800138000' })
    const bad = mount(SeeContactEdit, { props: { modelValue: { name: { a: 1 }, tel: '13800138000' } } as never, ...stubs })
    expect(typeof (bad.vm as any).validate()).toBe('string')
  })

  it('rejects a whitespace-only name or tel and accepts a tel containing spaces', async () => {
    const name = mount(SeeContactEdit, { props: { modelValue: { name: '   ', tel: '13800138000' } }, ...stubs })
    expect(typeof (name.vm as any).validate()).toBe('string')
    const tel = mount(SeeContactEdit, { props: { modelValue: { name: '张三', tel: '   ' } }, ...stubs })
    await tel.find('.see-contact-edit__btn--save').trigger('tap')
    expect(tel.emitted('onValidateError')).toHaveLength(1)
    const spaced = mount(SeeContactEdit, { props: { modelValue: { name: '张三', tel: '138 0013 8000' } }, ...stubs })
    expect((spaced.vm as any).validate()).toBeNull()
    const bad = mount(SeeContactEdit, { props: { modelValue: { name: '张三', tel: '12 34' } }, ...stubs })
    expect(typeof (bad.vm as any).validate()).toBe('string')
  })
})
