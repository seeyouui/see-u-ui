/**
 * SeeButton 微信小程序（MP-WEIXIN）专项测试
 * 验证空 touches 不抛错、禁用/loading 跳过水波纹、卸载后回调安全、无障碍属性
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeButton from '../../uni_modules/see-u-ui/components/see-button/see-button.vue'

describe('SeeButton (MP-WEIXIN)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('渲染 aria-busy / aria-disabled / aria-label 无障碍属性', async () => {
    const wrapper = mount(SeeButton, {
      props: { title: '提交', loading: true, isDisabled: false }
    })
    const button = wrapper.find('button')
    expect(button.attributes('aria-busy')).toBe('true')
    expect(button.attributes('aria-disabled')).toBe('true')
    expect(button.attributes('aria-label')).toBeTruthy()
  })

  it('空 touches 的 touchstart 不抛错且仍可启动水波纹', async () => {
    const wrapper = mount(SeeButton, {
      props: { title: '涟漪', isRipple: true }
    })
    await expect(wrapper.find('.see-button').trigger('touchstart', { touches: [], changedTouches: [] })).resolves.not.toThrow()
    await nextTick()
    await nextTick()
    // selectorQuery mock 返回默认尺寸后应进入 active
    expect(wrapper.find('.see-button-ripple').exists()).toBe(true)
  })

  it('isDisabled / loading 时不触发 click，且不查询节点做水波纹', async () => {
    const querySpy = vi.spyOn(uni, 'createSelectorQuery')

    const disabled = mount(SeeButton, {
      props: { title: '禁用', isDisabled: true, isRipple: true }
    })
    await disabled.find('button').trigger('click')
    await disabled.find('.see-button').trigger('touchstart', {
      touches: [{ clientX: 10, clientY: 10 }]
    })
    expect(disabled.emitted('click')).toBeUndefined()

    const loading = mount(SeeButton, {
      props: { title: '加载', loading: true, isRipple: true }
    })
    await loading.find('button').trigger('click')
    await loading.find('.see-button').trigger('touchstart', {
      touches: [{ clientX: 10, clientY: 10 }]
    })
    expect(loading.emitted('click')).toBeUndefined()

    // 禁用/loading 的 touchstart 应跳过 getClientRect
    const callsAfterGuarded = querySpy.mock.calls.length
    const normal = mount(SeeButton, { props: { title: '正常', isRipple: true } })
    await normal.find('.see-button').trigger('touchstart', {
      touches: [{ clientX: 12, clientY: 18 }]
    })
    await nextTick()
    expect(querySpy.mock.calls.length).toBeGreaterThan(callsAfterGuarded)
  })

  it('changedTouches 兜底可计算水波纹坐标', async () => {
    const wrapper = mount(SeeButton, { props: { title: '触点', isRipple: true } })
    await wrapper.find('.see-button').trigger('touchstart', {
      touches: [],
      changedTouches: [{ clientX: 40, clientY: 60 }]
    })
    await nextTick()
    await nextTick()
    const ripple = wrapper.find('.see-button-ripple')
    expect(ripple.exists()).toBe(true)
    expect(ripple.classes()).toContain('active')
  })

  it('测量返回数组时以首个按钮边界计算水波纹位置', async () => {
    const query = uni.createSelectorQuery()
    const node = query.select('.see-button')
    vi.mocked(node.boundingClientRect).mockImplementationOnce((callback) => {
      callback?.([{ left: 10, top: 20, width: 100, height: 40 }])
      return query
    })
    vi.mocked(uni.createSelectorQuery).mockReturnValueOnce(query)
    const wrapper = mount(SeeButton, { props: { isRipple: true } })
    await wrapper.find('.see-button').trigger('touchstart', { touches: [{ clientX: 70, clientY: 55 }] })
    await nextTick()
    await nextTick()
    const ripple = wrapper.get('.see-button-ripple')
    expect(ripple.classes()).toContain('active')
    expect(ripple.attributes('style')).toContain('left: 10px')
    expect(ripple.attributes('style')).toContain('top: -15px')
    wrapper.unmount()
  })

  it('卸载后 selectorQuery 回调不再把 active 置为 true', async () => {
    let rectCb: ((data: any) => void) | null = null
    vi.spyOn(uni, 'createSelectorQuery').mockReturnValue({
      in() {
        return this
      },
      select() {
        return this
      },
      boundingClientRect(cb?: any) {
        if (typeof cb === 'function') rectCb = cb
        return this
      },
      exec() {
        return this
      }
    } as any)

    const wrapper = mount(SeeButton, { props: { title: '卸载', isRipple: true } })
    await wrapper.find('.see-button').trigger('touchstart', {
      touches: [{ clientX: 5, clientY: 5 }]
    })
    wrapper.unmount()
    expect(() => {
      rectCb?.({ width: 100, height: 40, top: 0, left: 0, right: 100, bottom: 40 })
    }).not.toThrow()
    await nextTick()
    // 卸载后 isUnmounted 守卫应吞掉回调，页面上不应出现 active 水波纹
    expect(document.querySelector('.see-button-ripple.active')).toBeNull()
  })
})
