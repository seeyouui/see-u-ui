/**
 * SeeTreeSelect 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端单选 / 多选、max 限制、禁用选项、listbox 语义、roving tabindex、
 * 非数组 items / children、null 项、非法 mainActiveIndex、id 类型，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTreeSelect from '../../uni_modules/see-u-ui/components/see-tree-select/see-tree-select.vue'

const data = [
  {
    title: 'ZJ',
    children: [
      { id: 1, title: 'HZ' },
      { id: 2, title: 'WZ', isDisabled: true },
      { id: 3, title: 'NB' }
    ]
  },
  { title: 'JS', isDisabled: true, children: [{ id: 5, title: 'NJ' }] }
]
const itemsOf = (w: ReturnType<typeof mount>) => w.findAll('.see-tree-select__item')

describe('SeeTreeSelect (MP-WEIXIN)', () => {
  it('单选点击选项触发 update:modelValue / onChange', async () => {
    const w = mount(SeeTreeSelect, { props: { items: data, modelValue: 1 } })
    await itemsOf(w)[2].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([3])
    expect(w.emitted('onChange')?.[0]).toEqual([3])
  })

  it('禁用选项不响应点击', async () => {
    const w = mount(SeeTreeSelect, { props: { items: data, modelValue: 1 } })
    await itemsOf(w)[1].trigger('tap')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('点击禁用导航不切换', async () => {
    const w = mount(SeeTreeSelect, { props: { items: data } })
    await w.findAll('.see-sidebar__item')[1].trigger('tap')
    expect(w.emitted('update:mainActiveIndex')).toBeUndefined()
  })

  it('多选达到 max 后不能继续添加', async () => {
    const w = mount(SeeTreeSelect, { props: { items: data, modelValue: [1], isMultiple: true, max: 1 } })
    await itemsOf(w)[2].trigger('tap')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('右侧为 listbox，选项使用 roving tabindex，禁用选项移出 Tab 顺序', () => {
    const w = mount(SeeTreeSelect, { props: { items: data, modelValue: 3 } })
    expect(w.find('.see-tree-select__content').attributes('role')).toBe('listbox')
    expect(itemsOf(w).map((i) => i.attributes('tabindex'))).toEqual(['-1', '-1', '0'])
  })

  it('items 非数组时渲染为空', () => {
    for (const bad of [null, 'abc']) {
      const w = mount(SeeTreeSelect, { props: { items: bad as any } })
      expect(itemsOf(w)).toHaveLength(0)
    }
  })

  it('children 非数组时显示空状态，children 中含 null 时不报错', () => {
    const w = mount(SeeTreeSelect, { props: { items: [{ title: 'x', children: 'abc' }] as any } })
    expect(itemsOf(w)).toHaveLength(0)
    const n = mount(SeeTreeSelect, { props: { items: [{ title: 'x', children: [null, { id: 7, title: 'ok' }] }] as any } })
    expect(itemsOf(n)).toHaveLength(1)
  })

  it('导航项为 null 时不报错', () => {
    const w = mount(SeeTreeSelect, { props: { items: [null, data[0]] as any, mainActiveIndex: 1 } })
    expect(itemsOf(w)).toHaveLength(3)
  })

  it('mainActiveIndex 为 NaN 时显示第一个分类', () => {
    const w = mount(SeeTreeSelect, { props: { items: data, mainActiveIndex: NaN } })
    expect(itemsOf(w)).toHaveLength(3)
  })

  it('数字与数字字符串 id 视为同一选项', () => {
    const w = mount(SeeTreeSelect, { props: { items: data, modelValue: '1' } })
    expect(itemsOf(w)[0].attributes('aria-selected')).toBe('true')
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mount(SeeTreeSelect, { props: { items: data, modelValue: 1 } })
    await itemsOf(w)[2].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
