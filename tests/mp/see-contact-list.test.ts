/**
 * SeeContactList 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、选中、条目与编辑/新增按钮的 tabindex、禁用联系人、非数组列表与 null 条目
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeContactList from '../../uni_modules/see-u-ui/components/see-contact-list/see-contact-list.vue'
import type { ContactListItem } from '../../uni_modules/see-u-ui/components/see-contact-list/type'

const sample: ContactListItem[] = [
  { id: 1, name: '张三', tel: '13000000000', isDefault: true },
  { id: 2, name: '李四', tel: '13100000000', isDisabled: true },
  { id: 3, name: '赵六', tel: '13300000000' }
]

describe('SeeContactList (MP-WEIXIN)', () => {
  it('渲染列表并在点击时切换选中', async () => {
    const w = mount(SeeContactList, { props: { modelValue: 1, list: sample } })
    expect(w.find('.see-contact-list').attributes('role')).toBe('list')
    await w.findAll('.see-contact-list__item')[2].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([3])
    expect(w.emitted('onSelect')?.[0]?.[1]).toBe(2)
  })

  it('点击编辑与新增分别触发 onEdit 与 onAdd', async () => {
    const w = mount(SeeContactList, { props: { modelValue: 1, list: sample } })
    await w.find('.see-contact-list__edit').trigger('tap')
    expect(w.emitted('onEdit')?.[0]?.[0]).toMatchObject({ id: 1 })
    await w.find('.see-contact-list__add').trigger('tap')
    expect(w.emitted('onAdd')).toHaveLength(1)
  })

  it('条目使用 roving tabindex，禁用联系人移出 Tab 顺序', () => {
    const w = mount(SeeContactList, { props: { modelValue: 3, list: sample } })
    const items = w.findAll('.see-contact-list__item')
    expect(items.map((c) => c.attributes('tabindex'))).toEqual(['-1', '-1', '0'])
    expect(items[1].attributes('aria-disabled')).toBe('true')
  })

  it('编辑与新增按钮可聚焦', () => {
    const w = mount(SeeContactList, { props: { list: sample } })
    for (const edit of w.findAll('.see-contact-list__edit')) expect(edit.attributes('tabindex')).toBe('0')
    expect(w.find('.see-contact-list__add').attributes('tabindex')).toBe('0')
  })

  it('点击禁用联系人不改变选中，但仍触发 onClickItem', async () => {
    const w = mount(SeeContactList, { props: { modelValue: 1, list: sample } })
    await w.findAll('.see-contact-list__item')[1].trigger('tap')
    expect(w.emitted('onClickItem')).toHaveLength(1)
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('onSelect')).toBeUndefined()
  })

  it('list 非数组或包含 null 条目时安全渲染', () => {
    for (const list of [null, {}, 'abc']) {
      const w = mount(SeeContactList, { props: { list } as never })
      expect(w.find('.see-contact-list__empty').exists(), String(list)).toBe(true)
    }
    const w = mount(SeeContactList, { props: { list: [null, sample[0], sample[2]] } as never })
    expect(w.findAll('.see-contact-list__item')).toHaveLength(2)
    expect(w.text()).toContain('赵六')
  })
})
