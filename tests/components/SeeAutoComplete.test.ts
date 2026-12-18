import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeAutoComplete from '../../uni_modules/see-u-ui/components/see-auto-complete/see-auto-complete.vue'

describe('SeeAutoComplete', () => {
  it('filters local options, highlights match, and emits onSelect on tap', async () => {
    const wrapper = mount(SeeAutoComplete, {
      props: {
        modelValue: 'vu',
        options: ['Vue 3', 'Vite', 'TypeScript']
      }
    })
    await wrapper.find('.see-auto-complete__input').trigger('focus')
    const items = wrapper.findAll('.see-auto-complete__option')
    expect(items).toHaveLength(1)
    expect(wrapper.find('.see-auto-complete__match').text()).toBe('Vu')

    await items[0].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('Vue 3')
    expect(wrapper.emitted('onSelect')?.[0]?.[0]).toEqual({ value: 'Vue 3', label: 'Vue 3' })
  })

  it('supports keyboard navigation (ArrowDown, Enter, Escape) and skips disabled options', async () => {
    const wrapper = mount(SeeAutoComplete, {
      props: {
        modelValue: '',
        options: [{ value: 'First', isDisabled: true }, { value: 'Second' }, { value: 'Third' }]
      }
    })
    const input = wrapper.find('.see-auto-complete__input')
    await input.trigger('focus')
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('onSelect')?.[0]?.[0]).toEqual({ value: 'Second', label: 'Second' })

    await input.trigger('focus')
    expect(wrapper.find('.see-auto-complete__panel').exists()).toBe(true)
    await input.trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('.see-auto-complete__panel').exists()).toBe(false)
  })

  it('supports async fetchSuggestions with debounce and clearable', async () => {
    vi.useFakeTimers()
    const fetcher = vi.fn(async (q: string) => [{ value: q + '-result' }])
    const wrapper = mount(SeeAutoComplete, {
      props: {
        modelValue: 'hi',
        fetchSuggestions: fetcher,
        debounce: 100,
        isClearable: true
      }
    })
    await wrapper.find('.see-auto-complete__input').trigger('focus')
    vi.advanceTimersByTime(100)
    await Promise.resolve()
    await nextTick()

    expect(fetcher).toHaveBeenCalledWith('hi')
    expect(wrapper.findAll('.see-auto-complete__option')).toHaveLength(1)

    await wrapper.find('.see-auto-complete__clear').trigger('tap')
    expect(wrapper.emitted('onClear')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('')
    vi.useRealTimers()
  })

  it('shows empty state when no options match', async () => {
    const wrapper = mount(SeeAutoComplete, {
      props: { modelValue: 'zzz', options: ['Vue', 'Vite'], emptyText: 'Nothing here' }
    })
    await wrapper.find('.see-auto-complete__input').trigger('focus')
    expect(wrapper.find('.see-auto-complete__status-text').text()).toBe('Nothing here')
  })
})
