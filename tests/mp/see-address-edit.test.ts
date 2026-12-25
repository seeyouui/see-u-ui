/**
 * SeeAddressEdit 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、保存/删除/地区行的 tabindex、null 或非对象 modelValue、数字类型字段与邮编校验
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeAddressEdit from '../../uni_modules/see-u-ui/components/see-address-edit/see-address-edit.vue'

const stubs = { global: { stubs: { 'see-switch': true } } }
const valid = { name: '张三', tel: '13800138000', areaText: '浙江省 杭州市 西湖区', addressDetail: '文三路 1 号' }

describe('SeeAddressEdit (MP-WEIXIN)', () => {
  it('渲染表单，点击保存、删除与地区行分别触发事件', async () => {
    const w = mount(SeeAddressEdit, { props: { modelValue: valid, isShowDelete: true }, ...stubs })
    expect(w.find('.see-address-edit').attributes('role')).toBe('form')
    await w.find('.see-address-edit__cell--clickable').trigger('tap')
    expect(w.emitted('onClickArea')).toHaveLength(1)
    await w.find('.see-address-edit__btn--save').trigger('tap')
    expect(w.emitted('onSave')?.[0]?.[0]).toMatchObject({ name: '张三', tel: '13800138000' })
    await w.find('.see-address-edit__btn--delete').trigger('tap')
    expect(w.emitted('onDelete')).toHaveLength(1)
  })

  it('地区行、保存与删除按钮可聚焦，禁用保存时移出 Tab 顺序', () => {
    const w = mount(SeeAddressEdit, { props: { modelValue: valid, isShowDelete: true }, ...stubs })
    expect(w.find('.see-address-edit__cell--clickable').attributes('tabindex')).toBe('0')
    expect(w.find('.see-address-edit__btn--save').attributes('tabindex')).toBe('0')
    expect(w.find('.see-address-edit__btn--delete').attributes('tabindex')).toBe('0')
    const d = mount(SeeAddressEdit, { props: { modelValue: valid, isDisableSave: true }, ...stubs })
    expect(d.find('.see-address-edit__btn--save').attributes('tabindex')).toBe('-1')
    expect(d.find('.see-address-edit__btn--save').attributes('aria-disabled')).toBe('true')
  })

  it('modelValue 为 null 或非对象时按空地址渲染', async () => {
    for (const mv of [null, 'abc', 5, []]) {
      const w = mount(SeeAddressEdit, { props: { modelValue: mv } as never, ...stubs })
      expect((w.vm as any).getValues(), String(mv)).toMatchObject({ name: '', tel: '', addressDetail: '' })
      await w.find('.see-address-edit__btn--save').trigger('tap')
      expect(w.emitted('onValidateError'), String(mv)).toHaveLength(1)
      expect(w.emitted('onSave')).toBeUndefined()
    }
  })

  it('数字类型的姓名、电话与详细地址可以正常校验并保存', async () => {
    const w = mount(SeeAddressEdit, {
      props: { modelValue: { name: 123, tel: 13800138000, areaText: '浙江', addressDetail: 9 } } as never,
      ...stubs
    })
    expect((w.vm as any).validate()).toBeNull()
    await w.find('.see-address-edit__btn--save').trigger('tap')
    expect(w.emitted('onSave')?.[0]?.[0]).toMatchObject({ name: '123', tel: '13800138000', addressDetail: '9' })
  })

  it('显示邮编时，非 6 位数字的邮编校验失败，空邮编与 6 位邮编通过', async () => {
    const bad = mount(SeeAddressEdit, { props: { modelValue: { ...valid, postalCode: '12a' }, isShowPostal: true }, ...stubs })
    await bad.find('.see-address-edit__btn--save').trigger('tap')
    expect(bad.emitted('onValidateError')).toHaveLength(1)
    expect(bad.emitted('onSave')).toBeUndefined()
    for (const postalCode of ['', '310000', 310000]) {
      const ok = mount(SeeAddressEdit, { props: { modelValue: { ...valid, postalCode }, isShowPostal: true } as never, ...stubs })
      expect((ok.vm as any).validate(), String(postalCode)).toBeNull()
    }
  })
})
