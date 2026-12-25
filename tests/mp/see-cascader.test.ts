/**
 * SeeCascader 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端级联选择、禁用选项、触发区 / tab / 选项语义、非数组 options、null 选项、
 * 标量 modelValue、懒加载非数组结果，以及键盘处理与 Escape 监听仅在 H5 生效
 */
import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeCascader from '../../uni_modules/see-u-ui/components/see-cascader/see-cascader.vue'

const data = [
  {
    value: 'zj',
    text: 'ZJ',
    children: [
      { value: 'hz', text: 'HZ' },
      { value: 'wz', text: 'WZ', disabled: true }
    ]
  },
  { value: 'sh', text: 'SH' }
]
const opts = (w: ReturnType<typeof mount>) => w.findAll('.see-cascader__option')
const openPanel = async (w: ReturnType<typeof mount>) => {
  await w.find('.see-cascader__trigger').trigger('click')
  await nextTick()
}

describe('SeeCascader (MP-WEIXIN)', () => {
  it('逐级选择叶子节点后自动确认', async () => {
    const w = mount(SeeCascader, { props: { options: data } })
    await openPanel(w)
    await opts(w)[0].trigger('click')
    await nextTick()
    await opts(w)[0].trigger('click')
    await nextTick()
    await nextTick()
    expect(w.emitted('onConfirm')?.[0]?.[0]).toEqual(['zj', 'hz'])
  })

  it('禁用选项不响应点击', async () => {
    const w = mount(SeeCascader, { props: { options: data } })
    await openPanel(w)
    await opts(w)[0].trigger('click')
    await nextTick()
    expect(opts(w)[1].attributes('aria-disabled')).toBe('true')
    await opts(w)[1].trigger('click')
    await nextTick()
    await nextTick()
    expect(w.emitted('onConfirm')).toBeFalsy()
    expect(w.find('.see-cascader__overlay').exists()).toBe(true)
  })

  it('触发区、tab 与选项带有对应语义', async () => {
    const w = mount(SeeCascader, { props: { options: data, modelValue: ['zj', 'hz'] } })
    await nextTick()
    expect(w.find('.see-cascader__trigger').attributes('role')).toBe('button')
    await openPanel(w)
    expect(w.find('.see-cascader__tabs').attributes('role')).toBe('tablist')
    expect(w.findAll('.see-cascader__tab')[1].attributes('aria-selected')).toBe('true')
    expect(w.find('.see-cascader__list').attributes('role')).toBe('listbox')
    expect(opts(w)[0].attributes('aria-selected')).toBe('true')
    expect(opts(w)[1].attributes('aria-disabled')).toBe('true')
    expect(opts(w)[1].attributes('tabindex')).toBe('-1')
  })

  it('options 非数组时渲染空面板', async () => {
    for (const bad of [null, 'abc']) {
      const w = mount(SeeCascader, { props: { options: bad as any } })
      await openPanel(w)
      expect(opts(w)).toHaveLength(0)
    }
  })

  it('options 与 children 中的 null 项被隐藏', async () => {
    const w = mount(SeeCascader, {
      props: { options: [null, { value: 'a', text: 'A', children: [null, { value: 'a1', text: 'A1' }] }] as any }
    })
    await openPanel(w)
    expect(opts(w)).toHaveLength(1)
    await opts(w)[0].trigger('click')
    await nextTick()
    expect(opts(w)).toHaveLength(1)
  })

  it('标量 modelValue 视为单级路径', async () => {
    const w = mount(SeeCascader, { props: { options: data, modelValue: 'sh' as any } })
    await nextTick()
    expect(w.find('.see-cascader__trigger-text').text()).toBe('SH')
  })

  it('懒加载返回非数组时显示空状态', async () => {
    const w = mount(SeeCascader, {
      props: { options: [{ value: 'a', text: 'A', isLeaf: false }], isLazy: true, lazyLoad: async () => null as any }
    })
    await openPanel(w)
    await opts(w)[0].trigger('click')
    await new Promise((r) => setTimeout(r, 10))
    await nextTick()
    expect(w.find('.see-cascader__empty').exists()).toBe(true)
  })

  it('小程序端不处理键盘事件，也不注册 Escape 监听', async () => {
    const add = vi.spyOn(document, 'addEventListener')
    const w = mount(SeeCascader, { props: { options: data } })
    await w.find('.see-cascader__trigger').trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(w.find('.see-cascader__overlay').exists()).toBe(false)
    await openPanel(w)
    expect(add.mock.calls.some((c) => c[0] === 'keydown')).toBe(false)
    await opts(w)[1 - 1].trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(w.findAll('.see-cascader__tab')).toHaveLength(1)
    add.mockRestore()
  })
})
