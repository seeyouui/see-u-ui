/**
 * SeeContactEdit 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、保存/删除按钮的 tabindex、null 或非对象 modelValue、数字类型字段与电话空格
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeContactEdit from '../../uni_modules/see-u-ui/components/see-contact-edit/see-contact-edit.vue'

const stubs = { global: { stubs: { 'see-switch': true } } }
const valid = { name: '张三', tel: '13800138000' }

describe('SeeContactEdit (MP-WEIXIN)', () => {
  it('渲染表单，点击保存与删除分别触发 onSave 与 onDelete', async () => {
    const w = mount(SeeContactEdit, { props: { modelValue: valid, isShowDelete: true }, ...stubs })
    expect(w.find('.see-contact-edit').attributes('role')).toBe('form')
    await w.find('.see-contact-edit__btn--save').trigger('tap')
    expect(w.emitted('onSave')?.[0]?.[0]).toMatchObject({ name: '张三', tel: '13800138000' })
    await w.find('.see-contact-edit__btn--delete').trigger('tap')
    expect(w.emitted('onDelete')?.[0]?.[0]).toMatchObject({ name: '张三' })
  })

  it('保存与删除按钮可聚焦，禁用保存时移出 Tab 顺序', async () => {
    const w = mount(SeeContactEdit, { props: { modelValue: valid, isShowDelete: true }, ...stubs })
    expect(w.find('.see-contact-edit__btn--save').attributes('tabindex')).toBe('0')
    expect(w.find('.see-contact-edit__btn--delete').attributes('tabindex')).toBe('0')
    const d = mount(SeeContactEdit, { props: { modelValue: valid, isDisableSave: true }, ...stubs })
    expect(d.find('.see-contact-edit__btn--save').attributes('tabindex')).toBe('-1')
    expect(d.find('.see-contact-edit__btn--save').attributes('aria-disabled')).toBe('true')
    await d.find('.see-contact-edit__btn--save').trigger('tap')
    expect(d.emitted('onSave')).toBeUndefined()
  })

  it('modelValue 为 null 或非对象时按空联系人渲染', async () => {
    for (const mv of [null, 'abc', 5, []]) {
      const w = mount(SeeContactEdit, { props: { modelValue: mv } as never, ...stubs })
      expect((w.vm as any).getValues(), String(mv)).toMatchObject({ name: '', tel: '', isDefault: false })
      await w.find('.see-contact-edit__btn--save').trigger('tap')
      expect(w.emitted('onValidateError'), String(mv)).toHaveLength(1)
      expect(w.emitted('onSave')).toBeUndefined()
    }
  })

  it('数字类型的姓名与电话可以正常校验并保存', async () => {
    const w = mount(SeeContactEdit, { props: { modelValue: { name: 123, tel: 13800138000 } } as never, ...stubs })
    expect((w.vm as any).validate()).toBeNull()
    await w.find('.see-contact-edit__btn--save').trigger('tap')
    expect(w.emitted('onSave')?.[0]?.[0]).toMatchObject({ name: '123', tel: '13800138000' })
  })

  it('纯空白姓名校验失败，电话中的空格在校验时被忽略', async () => {
    const blank = mount(SeeContactEdit, { props: { modelValue: { name: '   ', tel: '13800138000' } }, ...stubs })
    await blank.find('.see-contact-edit__btn--save').trigger('tap')
    expect(blank.emitted('onValidateError')).toHaveLength(1)
    const spaced = mount(SeeContactEdit, { props: { modelValue: { name: '张三', tel: '138 0013 8000' } }, ...stubs })
    expect((spaced.vm as any).validate()).toBeNull()
  })
})
