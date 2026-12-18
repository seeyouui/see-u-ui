/**
 * SeeSelect 微信小程序（MP-WEIXIN）专项测试
 * 验证打开延迟定时器可取消，关闭/卸载后不会回弹 is-visible
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeSelect from '../../uni_modules/see-u-ui/components/see-select/see-select.vue'

const options = [
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai' }
]

describe('SeeSelect (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('打开后 dropdown 存在，延迟后带 is-visible', async () => {
    const wrapper = mount(SeeSelect, { props: { options } })
    await wrapper.find('.see-select__trigger').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-select__dropdown').exists()).toBe(true)
    await vi.advanceTimersByTimeAsync(30)
    await nextTick()
    expect(wrapper.find('.see-select__dropdown').classes()).toContain('is-visible')
  })

  it('打开后立即关闭，推进打开延迟不会回弹 is-visible', async () => {
    const wrapper = mount(SeeSelect, { props: { options } })
    await wrapper.find('.see-select__trigger').trigger('click')
    await nextTick()
    await wrapper.find('.see-select__overlay').trigger('click')
    await nextTick()
    await vi.advanceTimersByTimeAsync(30)
    await nextTick()
    const dropdown = wrapper.find('.see-select__dropdown')
    if (dropdown.exists()) {
      expect(dropdown.classes()).not.toContain('is-visible')
    }
    // 关闭动画结束后节点移除
    await vi.advanceTimersByTimeAsync(200)
    await nextTick()
    expect(wrapper.find('.see-select__dropdown').exists()).toBe(false)
  })

  it('打开过程中卸载，推进定时器不抛错', async () => {
    const wrapper = mount(SeeSelect, { props: { options, isFilterable: true } })
    await wrapper.find('.see-select__trigger').trigger('click')
    await nextTick()
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(1000)
    }).not.toThrow()
  })

  it('disabled 时不打开下拉', async () => {
    const wrapper = mount(SeeSelect, { props: { options, isDisabled: true } })
    await wrapper.find('.see-select__trigger').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-select__dropdown').exists()).toBe(false)
  })
})
