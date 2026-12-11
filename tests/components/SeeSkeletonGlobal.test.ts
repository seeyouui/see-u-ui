import { describe, it, expect, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeSkeletonGlobal from '../../uni_modules/see-u-ui/components/see-skeleton-global/see-skeleton-global.vue'
import { useSkeletonGlobal } from '../../uni_modules/see-u-ui/utils/hooks/useSkeletonGlobal'

describe('SeeSkeletonGlobal', () => {
  const { show, forceHide } = useSkeletonGlobal()

  afterEach(() => {
    forceHide()
  })

  it('未调用 show() 时不渲染', () => {
    const wrapper = mount(SeeSkeletonGlobal)
    expect(wrapper.find('.see-skeleton-global').exists()).toBe(false)
  })

  it('调用 show() 后渲染，默认开启动画', async () => {
    const wrapper = mount(SeeSkeletonGlobal)
    show()
    await nextTick()
    const root = wrapper.find('.see-skeleton-global')
    expect(root.exists()).toBe(true)
    expect(root.classes()).toContain('see-skeleton-global--animate')
  })

  it('animate=false 时关闭动画', async () => {
    const wrapper = mount(SeeSkeletonGlobal, { props: { animate: false } })
    show()
    await nextTick()
    expect(wrapper.find('.see-skeleton-global').classes()).not.toContain('see-skeleton-global--animate')
  })

  it('未传颜色时不写入覆盖变量（沿用主题色，适配暗色模式）', async () => {
    const wrapper = mount(SeeSkeletonGlobal)
    show()
    await nextTick()
    const style = wrapper.find('.see-skeleton-global').attributes('style') || ''
    expect(style).not.toContain('--see-skeleton-global-bg')
    expect(style).not.toContain('--see-skeleton-global-highlight')
  })

  it('bgColor / highlightColor 生效', async () => {
    const wrapper = mount(SeeSkeletonGlobal, { props: { bgColor: '#eeeeee', highlightColor: '#ffffff' } })
    show()
    await nextTick()
    const style = wrapper.find('.see-skeleton-global').attributes('style') || ''
    expect(style).toContain('--see-skeleton-global-bg: #eeeeee')
    expect(style).toContain('--see-skeleton-global-highlight: #ffffff')
  })
  it('默认 rows=5 时渲染 5 张默认卡片', async () => {
    const wrapper = mount(SeeSkeletonGlobal)
    show()
    await nextTick()
    expect(wrapper.findAll('.see-skeleton-global__card')).toHaveLength(5)
  })

  it('rows 控制默认插槽卡片数量', async () => {
    const wrapper = mount(SeeSkeletonGlobal, { props: { rows: 3 } })
    show()
    await nextTick()
    expect(wrapper.findAll('.see-skeleton-global__card')).toHaveLength(3)
  })

  it('rows=0 时默认插槽不渲染卡片', async () => {
    const wrapper = mount(SeeSkeletonGlobal, { props: { rows: 0 } })
    show()
    await nextTick()
    expect(wrapper.find('.see-skeleton-global').exists()).toBe(true)
    expect(wrapper.findAll('.see-skeleton-global__card')).toHaveLength(0)
  })

  it('自定义默认插槽时不受 rows 影响', async () => {
    const wrapper = mount(SeeSkeletonGlobal, {
      props: { rows: 8 },
      slots: { default: '<view class="custom-skel">x</view>' }
    })
    show()
    await nextTick()
    expect(wrapper.find('.custom-skel').exists()).toBe(true)
    expect(wrapper.findAll('.see-skeleton-global__card')).toHaveLength(0)
  })
})
