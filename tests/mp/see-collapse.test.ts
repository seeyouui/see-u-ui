/**
 * SeeCollapse / SeeCollapseItem 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端展开折叠、手风琴、禁用项、动态移除、懒加载内容、无障碍属性，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, defineComponent, ref } from 'vue'
import SeeCollapse from '../../uni_modules/see-u-ui/components/see-collapse/see-collapse.vue'
import SeeCollapseItem from '../../uni_modules/see-u-ui/components/see-collapse/see-collapse-item.vue'

const Host = defineComponent({
  components: { SeeCollapse, SeeCollapseItem },
  props: {
    modelValue: { type: null, default: () => [] },
    isAccordion: { type: Boolean, default: false },
    showC: { type: Boolean, default: true },
    lazy: { type: Boolean, default: false }
  },
  emits: ['update:modelValue'],
  setup() {
    const collapseRef = ref<any>(null)
    return { collapseRef }
  },
  template:
    '<SeeCollapse ref="collapseRef" :modelValue="modelValue" :isAccordion="isAccordion" @update:modelValue="$emit(\'update:modelValue\', $event)"><SeeCollapseItem name="a" title="A" :isLazy="lazy">a content</SeeCollapseItem><SeeCollapseItem name="b" title="B" isDisabled>b content</SeeCollapseItem><SeeCollapseItem v-if="showC" name="c" title="C">c content</SeeCollapseItem></SeeCollapse>'
})

const last = (w: any) => w.emitted('update:modelValue')?.at(-1)?.[0]

describe('SeeCollapse (MP-WEIXIN)', () => {
  it('点击标题展开，再次点击收起', async () => {
    const w = mount(Host, { props: { modelValue: [] } })
    await nextTick()
    const a = w.findAll('.see-collapse-item__header')[0]
    await a.trigger('click')
    await nextTick()
    expect(last(w)).toEqual(['a'])
    await w.setProps({ modelValue: ['a'] })
    await a.trigger('click')
    await nextTick()
    expect(last(w)).toEqual([])
  })

  it('禁用项点击不触发更新', async () => {
    const w = mount(Host, { props: { modelValue: [] } })
    await nextTick()
    await w.findAll('.see-collapse-item__header')[1].trigger('click')
    await nextTick()
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('手风琴模式切换到另一项时只保留新展开项', async () => {
    const w = mount(Host, { props: { modelValue: ['a'], isAccordion: true } })
    await nextTick()
    await w.findAll('.see-collapse-item__header')[2].trigger('click')
    await nextTick()
    expect(last(w)).toEqual(['c'])
  })

  it('手风琴模式收到多个展开项时只展开第一个', async () => {
    const w = mount(Host, { props: { modelValue: ['a', 'c'], isAccordion: true } })
    await nextTick()
    expect(w.findAll('.see-collapse-item__content--expanded')).toHaveLength(1)
  })

  it('动态移除已展开的 item 后同步移除其 name', async () => {
    const w = mount(Host, { props: { modelValue: ['c'] } })
    await nextTick()
    await w.setProps({ showC: false })
    await nextTick()
    await nextTick()
    expect(last(w)).toEqual([])
  })

  it('懒加载内容在首次展开前不渲染', async () => {
    const w = mount(Host, { props: { modelValue: [], lazy: true } })
    await nextTick()
    expect(w.text()).not.toContain('a content')
    await w.findAll('.see-collapse-item__header')[0].trigger('click')
    await w.setProps({ modelValue: ['a'] })
    await nextTick()
    expect(w.text()).toContain('a content')
  })

  it('标题栏暴露 button 语义、展开状态与可聚焦状态', async () => {
    const w = mount(Host, { props: { modelValue: ['a'] } })
    await nextTick()
    const [a, b] = w.findAll('.see-collapse-item__header')
    expect(a.attributes('role')).toBe('button')
    expect(a.attributes('aria-expanded')).toBe('true')
    expect(a.attributes('tabindex')).toBe('0')
    expect(b.attributes('aria-disabled')).toBe('true')
    expect(b.attributes('tabindex')).toBe('-1')
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mount(Host, { props: { modelValue: [] } })
    await nextTick()
    await w.findAll('.see-collapse-item__header')[0].trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('item 在 nextTick 前卸载不会抛错', async () => {
    const w = mount(Host, { props: { modelValue: ['c'] } })
    w.unmount()
    await nextTick()
    await nextTick()
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
