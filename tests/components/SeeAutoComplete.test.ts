import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'
import SeeAutoComplete from '../../uni_modules/see-u-ui/components/see-auto-complete/see-auto-complete.vue'

describe('SeeAutoComplete', () => {
  it('skips unloaded options and updates when an earlier match arrives', async () => {
    const options = reactive(new Array<string>(1000))
    options[10] = 'Clay'
    options[900] = 'Cloud'
    const wrapper = mount(SeeAutoComplete, { props: { options, modelValue: 'cl', maxSuggestions: 2 } })
    await wrapper.get('.see-auto-complete__input').trigger('focus')
    const texts = () => wrapper.findAll('.see-auto-complete__option').map((item) => item.text())
    expect(texts()).toEqual(['Clay', 'Cloud'])
    options[1] = 'Cliff'
    await nextTick()
    expect(texts()).toEqual(['Cliff', 'Clay'])
    wrapper.unmount()
  })

  it('stops after enough local matches and resumes when earlier matches change', async () => {
    let tailReads = 0
    const first = reactive({ value: 'first', label: 'Ka' })
    const options = [
      'skip',
      first,
      { value: 'KA-2', label: 'Second', isDisabled: true },
      {
        get value() {
          tailReads++
          return 'ka-3'
        }
      }
    ]
    const wrapper = mount(SeeAutoComplete, { props: { modelValue: ' ka ', maxSuggestions: 2 } })
    // mount() inspects nested initial props for refs. Count reads from the component only.
    await wrapper.setProps({ options })
    await wrapper.get('.see-auto-complete__input').trigger('focus')
    const texts = () => wrapper.findAll('.see-auto-complete__option').map((item) => item.text())
    expect(texts()).toEqual(['Ka', 'Second'])
    expect(tailReads).toBe(0)
    first.label = 'skip'
    await nextTick()
    expect(texts()).toEqual(['Second', 'ka-3'])
    await wrapper.setProps({ isFilterLocal: false, maxSuggestions: 1.5 })
    expect(texts()).toEqual(['skip'])
    await wrapper.setProps({ maxSuggestions: 0.5 })
    expect(texts()).toEqual([])
    await wrapper.setProps({ maxSuggestions: 0 })
    expect(texts()).toEqual(['skip', 'skip', 'Second', 'ka-3'])
    wrapper.unmount()
  })

  it('can expand a capped remote response without refetching or filtering it locally', async () => {
    const fetchSuggestions = vi.fn(() => ['First', 'Second'])
    const wrapper = mount(SeeAutoComplete, { props: { modelValue: 'query', fetchSuggestions, debounce: 0, maxSuggestions: 1 } })
    await wrapper.get('.see-auto-complete__input').trigger('focus')
    await nextTick()
    expect(wrapper.findAll('.see-auto-complete__option')).toHaveLength(1)
    await wrapper.setProps({ maxSuggestions: -1 })
    expect(wrapper.findAll('.see-auto-complete__option')).toHaveLength(2)
    expect(fetchSuggestions).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })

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

  it('keeps the panel open when expose open() is called within the blur close delay', async () => {
    vi.useFakeTimers()
    const wrapper = mount(SeeAutoComplete, { props: { modelValue: '', options: ['Apple', 'Banana'] } })
    const input = wrapper.find('.see-auto-complete__input')
    await input.trigger('focus')
    await input.trigger('blur')
    ;(wrapper.vm as unknown as { open: () => void }).open()
    await nextTick()
    expect(wrapper.find('.see-auto-complete__panel').exists()).toBe(true)
    vi.advanceTimersByTime(300)
    await nextTick()
    expect(wrapper.find('.see-auto-complete__panel').exists()).toBe(true)
    wrapper.unmount()
    vi.useRealTimers()
  })

  it('still closes the panel after blur when nothing reopens it', async () => {
    vi.useFakeTimers()
    const wrapper = mount(SeeAutoComplete, { props: { modelValue: '', options: ['Apple'] } })
    const input = wrapper.find('.see-auto-complete__input')
    await input.trigger('focus')
    expect(wrapper.find('.see-auto-complete__panel').exists()).toBe(true)
    await input.trigger('blur')
    vi.advanceTimersByTime(100)
    await nextTick()
    expect(wrapper.find('.see-auto-complete__panel').exists()).toBe(true)
    vi.advanceTimersByTime(100)
    await nextTick()
    expect(wrapper.find('.see-auto-complete__panel').exists()).toBe(false)
    expect(wrapper.emitted('onBlur')).toHaveLength(1)
    wrapper.unmount()
    vi.useRealTimers()
  })

  it('ignores an older async response that resolves after a newer query', async () => {
    vi.useFakeTimers()
    const resolvers: Record<string, (v: string[]) => void> = {}
    const fetcher = vi.fn((q: string) => new Promise<string[]>((resolve) => (resolvers[q] = resolve)))
    const wrapper = mount(SeeAutoComplete, {
      props: { modelValue: '', fetchSuggestions: fetcher, debounce: 10 }
    })
    const input = wrapper.find('.see-auto-complete__input')
    await input.trigger('focus')
    await input.setValue('a')
    await input.trigger('input', { detail: { value: 'a' } })
    vi.advanceTimersByTime(10)
    await input.trigger('input', { detail: { value: 'ab' } })
    vi.advanceTimersByTime(10)
    expect(fetcher).toHaveBeenCalledWith('ab')
    resolvers.ab(['ab-new'])
    await Promise.resolve()
    await nextTick()
    resolvers.a(['a-old'])
    await Promise.resolve()
    await nextTick()
    const texts = wrapper.findAll('.see-auto-complete__option').map((o) => o.text())
    expect(texts).toEqual(['ab-new'])
    wrapper.unmount()
    vi.useRealTimers()
  })

  it('does not run a pending debounced fetch after unmount', async () => {
    vi.useFakeTimers()
    const fetcher = vi.fn(async (q: string) => [q])
    const wrapper = mount(SeeAutoComplete, {
      props: { modelValue: 'x', fetchSuggestions: fetcher, debounce: 100 }
    })
    await wrapper.find('.see-auto-complete__input').trigger('focus')
    expect(fetcher).not.toHaveBeenCalled()
    wrapper.unmount()
    vi.advanceTimersByTime(500)
    await Promise.resolve()
    expect(fetcher).not.toHaveBeenCalled()
    vi.useRealTimers()
  })

  it('settles an in-flight fetch after unmount without errors', async () => {
    vi.useFakeTimers()
    let resolveFetch: (v: string[]) => void = () => {}
    let rejectFetch: (e: Error) => void = () => {}
    const fetcher = vi.fn(
      () =>
        new Promise<string[]>((resolve, reject) => {
          resolveFetch = resolve
          rejectFetch = reject
        })
    )
    const wrapper = mount(SeeAutoComplete, {
      props: { modelValue: 'x', fetchSuggestions: fetcher, debounce: 0 }
    })
    await wrapper.find('.see-auto-complete__input').trigger('focus')
    expect(fetcher).toHaveBeenCalledTimes(1)
    wrapper.unmount()
    resolveFetch(['late'])
    await Promise.resolve()
    await nextTick()

    const wrapper2 = mount(SeeAutoComplete, {
      props: { modelValue: 'y', fetchSuggestions: fetcher, debounce: 0 }
    })
    await wrapper2.find('.see-auto-complete__input').trigger('focus')
    wrapper2.unmount()
    rejectFetch(new Error('late failure'))
    await Promise.resolve()
    await nextTick()
    expect(fetcher).toHaveBeenCalledTimes(2)
    vi.useRealTimers()
  })
})
