import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeSearch from '../../uni_modules/see-u-ui/components/see-search/see-search.vue'

describe('SeeSearch', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders search root and input with a11y roles', () => {
    const wrapper = mount(SeeSearch, {
      props: { modelValue: 'vue', placeholder: '搜索', isShowAction: true, actionText: '取消' }
    })
    expect(wrapper.find('.see-search').attributes('role')).toBe('search')
    expect(wrapper.find('.see-search__input').exists()).toBe(true)
    expect(wrapper.find('.see-search__clear').attributes('role')).toBe('button')
    expect(wrapper.find('.see-search__action').attributes('role')).toBe('button')
    expect(wrapper.find('.see-search__action').attributes('aria-label')).toBe('取消')
    wrapper.unmount()
  })

  it('shows clear when clearable and has value', async () => {
    const wrapper = mount(SeeSearch, { props: { modelValue: 'abc', isClearable: true } })
    expect(wrapper.find('.see-search__clear').exists()).toBe(true)
    await wrapper.find('.see-search__clear').trigger('click')
    expect(wrapper.emitted('onClear')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
    wrapper.unmount()
  })

  it('shows action and emits onCancel', async () => {
    const wrapper = mount(SeeSearch, {
      props: { isShowAction: true, actionText: '取消' }
    })
    expect(wrapper.text()).toContain('取消')
    await wrapper.find('.see-search__action').trigger('click')
    expect(wrapper.emitted('onCancel')).toHaveLength(1)
    wrapper.unmount()
  })

  it('applies round shape class', () => {
    const wrapper = mount(SeeSearch, { props: { shape: 'round' } })
    expect(wrapper.find('.see-search').classes()).toContain('see-search--round')
    wrapper.unmount()
  })

  it('ignores input, clear, cancel, search and focus when disabled', async () => {
    vi.useFakeTimers()
    const wrapper = mount(SeeSearch, {
      props: { modelValue: 'x', isClearable: true, isShowAction: true, isDisabled: true }
    })
    expect(wrapper.find('.see-search__clear').exists()).toBe(false)
    await wrapper.find('.see-search__action').trigger('click')
    await wrapper.find('.see-search__input').trigger('confirm')
    await wrapper.find('.see-search__input').trigger('input', { detail: { value: 'y' } })
    ;(wrapper.vm as unknown as { focus: () => void }).focus()
    await nextTick()
    expect(vi.getTimerCount()).toBe(0)
    expect(wrapper.emitted('onCancel')).toBeUndefined()
    expect(wrapper.emitted('onSearch')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })

  it('emits onSearch from confirm and supports H5 target.value input fallback', async () => {
    const wrapper = mount(SeeSearch, { props: { modelValue: 'kit' } })
    const input = wrapper.find('.see-search__input')
    await input.trigger('confirm')
    expect(wrapper.emitted('onSearch')?.[0]).toEqual(['kit'])
    ;(input.element as HTMLInputElement).value = 'hello'
    await input.trigger('input')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['hello'])
    expect(wrapper.emitted('onInput')?.[0]).toEqual(['hello'])
    wrapper.unmount()
  })

  it('does not leak focusTimer when unmounted before nextTick or called twice synchronously', async () => {
    vi.useFakeTimers()
    const wrapper = mount(SeeSearch, { props: { modelValue: 'abc', isClearable: true } })
    const vm = wrapper.vm as unknown as { focus: () => void }
    vm.focus()
    vm.focus()
    await nextTick()
    expect(vi.getTimerCount()).toBe(1)
    vi.advanceTimersByTime(100)
    expect(vi.getTimerCount()).toBe(0)
    wrapper.unmount()

    // 调用 focus 后立即卸载（nextTick 尚未执行），不应创建残留定时器
    const wrapper2 = mount(SeeSearch, { props: { modelValue: 'abc', isClearable: true } })
    ;(wrapper2.vm as unknown as { focus: () => void }).focus()
    wrapper2.unmount()
    await nextTick()
    expect(vi.getTimerCount()).toBe(0)

    // 点击清除触发 nextTick(doFocus) 后立即卸载，不应创建残留定时器
    const wrapper3 = mount(SeeSearch, { props: { modelValue: 'abc', isClearable: true } })
    await wrapper3.find('.see-search__clear').trigger('click')
    wrapper3.unmount()
    await nextTick()
    expect(vi.getTimerCount()).toBe(0)
  })
})
