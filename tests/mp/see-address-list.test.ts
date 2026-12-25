/**
 * SeeAddressList 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、选中、条目与编辑/新增按钮的 tabindex、禁用项、非数组列表与 null 条目
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeAddressList from '../../uni_modules/see-u-ui/components/see-address-list/see-address-list.vue'
import type { AddressListItem } from '../../uni_modules/see-u-ui/components/see-address-list/type'

const sample: AddressListItem[] = [
  { id: 1, name: '张三', tel: '13000000000', address: '文三路 1 号', isDefault: true },
  { id: 2, name: '李四', tel: '13100000000', address: '文一西路 2 号', isDisabled: true },
  { id: 3, name: '赵六', tel: '13300000000', address: '望京 3 号' }
]
const disabled: AddressListItem[] = [{ id: 9, name: '王五', tel: '13200000000', address: '朝阳区', isDisabled: true }]

describe('SeeAddressList (MP-WEIXIN)', () => {
  it('渲染列表并在点击时切换选中', async () => {
    const w = mount(SeeAddressList, { props: { modelValue: 1, list: sample } })
    expect(w.find('.see-address-list').attributes('role')).toBe('list')
    await w.findAll('.see-address-list__item')[2].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([3])
    expect(w.emitted('onSelect')?.[0]?.[1]).toBe(2)
  })

  it('点击编辑与新增分别触发 onEdit 与 onAdd', async () => {
    const w = mount(SeeAddressList, { props: { modelValue: 1, list: sample } })
    await w.find('.see-address-list__edit').trigger('tap')
    expect(w.emitted('onEdit')?.[0]?.[0]).toMatchObject({ id: 1 })
    await w.find('.see-address-list__add').trigger('tap')
    expect(w.emitted('onAdd')).toHaveLength(1)
  })

  it('条目使用 roving tabindex，禁用条目移出 Tab 顺序', () => {
    const w = mount(SeeAddressList, { props: { modelValue: 3, list: sample, disabledList: disabled } })
    const items = w.findAll('.see-address-list__item')
    expect(items.slice(0, 3).map((c) => c.attributes('tabindex'))).toEqual(['-1', '-1', '0'])
    expect(items[1].attributes('aria-disabled')).toBe('true')
    expect(items[3].attributes('tabindex')).toBe('-1')
  })

  it('编辑与新增按钮可聚焦', () => {
    const w = mount(SeeAddressList, { props: { list: sample, disabledList: disabled } })
    for (const edit of w.findAll('.see-address-list__edit')) expect(edit.attributes('tabindex')).toBe('0')
    expect(w.find('.see-address-list__add').attributes('tabindex')).toBe('0')
  })

  it('禁用条目与不可配送条目点击不改变选中', async () => {
    const w = mount(SeeAddressList, { props: { modelValue: 1, list: sample, disabledList: disabled } })
    const items = w.findAll('.see-address-list__item')
    await items[1].trigger('tap')
    await items[3].trigger('tap')
    expect(w.emitted('onClickItem')).toHaveLength(2)
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('onSelect')).toBeUndefined()
  })

  it('list 或 disabledList 非数组或包含 null 条目时安全渲染', () => {
    for (const list of [null, {}, 'abc']) {
      const w = mount(SeeAddressList, { props: { list, disabledList: null } as never })
      expect(w.find('.see-address-list__empty').exists(), String(list)).toBe(true)
    }
    const w = mount(SeeAddressList, { props: { list: [null, sample[0]], disabledList: [null, disabled[0]] } as never })
    expect(w.findAll('.see-address-list__item')).toHaveLength(2)
    expect(w.text()).toContain('王五')
  })
})
