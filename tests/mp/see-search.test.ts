/**
 * SeeSearch 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序 detail.value 输入、confirm 搜索、清除重聚焦与卸载/禁用边界
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeSearch from '../../uni_modules/see-u-ui/components/see-search/see-search.vue'

describe('SeeSearch (MP-WEIXIN)', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('读取小程序 input 的 detail.value 并触发 update:modelValue 与 onInput', async () => {
    const wrapper = mount(SeeSearch, { props: { modelValue: '' } })
    const input = wrapper.find('.see-search__input')
    await input.trigger('input', { detail: { value: '小程序搜索' } })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['小程序搜索'])
    expect(wrapper.emitted('onInput')?.[0]).toEqual(['小程序搜索'])
    wrapper.unmount()
  })

  it('confirm 触发 onSearch，blur 触发 onBlur 与 onChange', async () => {
    const wrapper = mount(SeeSearch, { props: { modelValue: '关键词' } })
    const input = wrapper.find('.see-search__input')
    await input.trigger('focus')
    expect(wrapper.find('.see-search').classes()).toContain('is-focused')
    await input.trigger('confirm')
    expect(wrapper.emitted('onSearch')?.[0]).toEqual(['关键词'])
    await input.trigger('blur')
    expect(wrapper.find('.see-search').classes()).not.toContain('is-focused')
    expect(wrapper.emitted('onBlur')).toHaveLength(1)
    expect(wrapper.emitted('onChange')?.[0]).toEqual(['关键词'])
    wrapper.unmount()
  })

  it('点击清除后通过 focus 定时器重置，卸载前调用 focus 不泄漏定时器', async () => {
    vi.useFakeTimers()
    const wrapper = mount(SeeSearch, { props: { modelValue: 'hello', isClearable: true } })
    await wrapper.find('.see-search__clear').trigger('click')
    expect(wrapper.emitted('onClear')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
    await nextTick()
    await nextTick()
    expect(vi.getTimerCount()).toBe(1)
    wrapper.unmount()
    expect(vi.getTimerCount()).toBe(0)

    const w2 = mount(SeeSearch, { props: { modelValue: 'world', isClearable: true } })
    ;(w2.vm as unknown as { focus: () => void }).focus()
    w2.unmount()
    await nextTick()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('禁用态屏蔽取消、搜索与输入，只读态隐藏清除按钮并忽略 focus', async () => {
    vi.useFakeTimers()
    const disabled = mount(SeeSearch, {
      props: { modelValue: 'x', isShowAction: true, isDisabled: true }
    })
    await disabled.find('.see-search__action').trigger('click')
    await disabled.find('.see-search__input').trigger('confirm')
    await disabled.find('.see-search__input').trigger('input', { detail: { value: 'y' } })
    expect(disabled.emitted('onCancel')).toBeUndefined()
    expect(disabled.emitted('onSearch')).toBeUndefined()
    expect(disabled.emitted('update:modelValue')).toBeUndefined()
    disabled.unmount()

    const readonly = mount(SeeSearch, {
      props: { modelValue: 'x', isClearable: true, isReadonly: true }
    })
    expect(readonly.find('.see-search__clear').exists()).toBe(false)
    ;(readonly.vm as unknown as { focus: () => void }).focus()
    await nextTick()
    expect(vi.getTimerCount()).toBe(0)
    readonly.unmount()
  })

  it('暴露 role=search 与清除/取消按钮无障碍属性', () => {
    const wrapper = mount(SeeSearch, {
      props: { modelValue: 'a', isClearable: true, isShowAction: true, actionText: '取消' }
    })
    expect(wrapper.find('.see-search').attributes('role')).toBe('search')
    expect(wrapper.find('.see-search__clear').attributes('role')).toBe('button')
    expect(wrapper.find('.see-search__action').attributes('role')).toBe('button')
    expect(wrapper.find('.see-search__action').attributes('aria-label')).toBe('取消')
    wrapper.unmount()
  })
})
