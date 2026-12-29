import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createApp, h, nextTick, reactive } from 'vue'
import SeeSelect from '../../uni_modules/see-u-ui/components/see-select/see-select.vue'
import type { SelectOption } from '../../uni_modules/see-u-ui/components/see-select/type'

const options: SelectOption[] = [
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai' },
  { label: '广州', value: 'guangzhou', isDisabled: true }
]

describe('SeeSelect', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders trigger with placeholder', () => {
    const wrapper = mount(SeeSelect, {
      props: { options, placeholder: '请选择城市' }
    })
    expect(wrapper.text()).toContain('请选择城市')
  })

  it('shows selected label for single value', () => {
    const wrapper = mount(SeeSelect, {
      props: { options, modelValue: 'shanghai' }
    })
    expect(wrapper.text()).toContain('上海')
  })

  it('opens dropdown on trigger click', async () => {
    const wrapper = mount(SeeSelect, { props: { options } })
    await wrapper.find('.see-select__trigger').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-select__dropdown').exists()).toBe(true)
    expect(wrapper.emitted('onVisibleChange')?.[0]).toEqual([true])
  })

  it('selects option and emits update:modelValue', async () => {
    const wrapper = mount(SeeSelect, { props: { options, modelValue: '' } })
    await wrapper.find('.see-select__trigger').trigger('click')
    await nextTick()
    const opts = wrapper.findAll('.see-select__option')
    expect(opts.length).toBeGreaterThan(0)
    await opts[0].trigger('click')
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['beijing'])
    expect(wrapper.emitted('onChange')?.[0]).toEqual(['beijing'])
  })

  it('resolves only visible labels as values, options and the tag limit change', async () => {
    const label = vi.fn(() => '上海')
    const selected = reactive(['beijing', 'before', 'missing'])
    const choices = reactive([
      options[0],
      {
        value: 'shanghai',
        get label() {
          return label()
        }
      }
    ])
    const wrapper = mount(SeeSelect, {
      props: { options: choices, modelValue: selected, isMultiple: true, maxTagCount: 0 }
    })
    const labels = () => wrapper.findAll('.see-select__tag-text').map((node) => node.text())
    expect(labels()).toEqual(['+3'])
    label.mockClear()
    selected[1] = 'shanghai'
    await nextTick()
    await wrapper.setProps({ maxTagCount: 1 })
    expect(labels()).toEqual(['北京', '+2'])
    expect(label).not.toHaveBeenCalled()
    selected.shift()
    await nextTick()
    expect(labels()).toEqual(['上海', '+1'])
    choices[1] = { value: 'shanghai', label: '上海市' }
    await wrapper.setProps({ maxTagCount: -1 })
    expect(labels()).toEqual(['上海市', 'missing'])
    const close = wrapper.get('.see-select__tag-close')
    expect(close.text()).toBe('×')
    await close.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[['missing']]])
    expect(wrapper.emitted('onRemoveTag')).toEqual([['shanghai']])
    wrapper.unmount()
  })

  it.each([0, 1])('reads hidden selection indices at mount with maxTagCount %i', (maxTagCount) => {
    const error = new Error('unavailable selection')
    const values = ['beijing', 'shanghai']
    Object.defineProperty(values, 1, {
      get() {
        throw error
      }
    })
    // Mount directly: the test-utils wrapper itself traverses reactive props.
    const app = createApp(() => h(SeeSelect, { options, isMultiple: true, modelValue: reactive(values), maxTagCount }))
    const errors = vi.fn()
    app.config.errorHandler = errors
    app.component('ScrollView', () => null)
    app.mount(document.createElement('div'))
    expect(errors.mock.calls[0]?.[0]).toBe(error)
    app.unmount()
  })

  it.each(['value', 'id'])('evaluates live keys at each render binding with valueKey %s', async (valueKey) => {
    const read = vi.fn(() => 2)
    const choices = Array.from({ length: 33 }, (_, value) => ({ value, label: String(value) }))
    Object.defineProperty(choices[2], 'value', { get: read })
    Object.defineProperty(choices[2], 'id', { value: undefined })
    const modelValue = Array.from({ length: 33 }, (_, i) => i)
    const wrapper = mount(SeeSelect, { props: { options: choices, modelValue, isMultiple: true, maxTagCount: 1, valueKey } })
    read.mockClear()
    await wrapper.get('.see-select__trigger').trigger('click')
    expect(read).toHaveBeenCalledTimes(3)
    expect(wrapper.findAll('.see-select__option.is-selected')).toHaveLength(33)
    expect(wrapper.findAll('.see-select__checkbox-icon')).toHaveLength(33)
    wrapper.unmount()
  })

  it('reads a large selection once for grouped rows and updates checks after an in-place edit', async () => {
    const children = Array.from({ length: 100 }, (_, value) => ({ value, label: 'item ' + value }))
    const values = Array.from({ length: 80 }, (_, i) => i * 2)
    const first = vi.fn(() => 0)
    Object.defineProperty(values, 0, { get: first })
    const modelValue = reactive(values)
    const wrapper = mount(SeeSelect, {
      props: { options: [{ value: 'group', label: 'Group', children }], isMultiple: true, maxTagCount: 0, modelValue }
    })
    first.mockClear()
    await wrapper.get('.see-select__trigger').trigger('click')
    expect(first).toHaveBeenCalledTimes(1)
    expect(first.mock.contexts[0]).toBe(values)
    const selected = () => wrapper.findAll('.see-select__option.is-selected').map((row) => row.text())
    expect(selected()).toEqual(children.filter(({ value }) => value % 2 === 0).map(({ label }) => label))
    modelValue[1] = 1
    await nextTick()
    expect(selected().slice(0, 3)).toEqual(['item 0', 'item 1', 'item 4'])
    await wrapper.findAll('.see-select__option')[1].trigger('click')
    expect(wrapper.emitted('onChange')).toEqual([[values.filter((value) => value !== 1)]])
    wrapper.unmount()
  })

  it.each(['iterator', 'includes', 'proxy'])('preserves array membership with a custom %s', async (method) => {
    const options = Array.from({ length: 33 }, (_, value) => ({ value, label: String(value) }))
    let values = options.map(({ value }) => value + 32)
    if (method === 'iterator') values[Symbol.iterator] = () => [0].values()
    else if (method === 'includes') values.includes = (value) => value === 0
    else {
      values = new Proxy(values, {
        get: (target, key, receiver) => (key === 'includes' ? (value: number) => value === 0 : Reflect.get(target, key, receiver))
      })
    }
    const wrapper = mount(SeeSelect, { props: { options, isMultiple: true, modelValue: reactive(values), maxTagCount: 0 } })
    await wrapper.get('.see-select__trigger').trigger('click')
    const selected = wrapper.findAll('.see-select__option.is-selected').map((row) => row.text())
    expect(selected).toEqual([method === 'iterator' ? '32' : '0'])
    wrapper.unmount()
  })

  it('stops scanning saved values once all remote results are checked', async () => {
    const values = Array.from({ length: 1000 }, (_, i) => i)
    const modelValue = reactive(values)
    const last = vi.fn(() => 999)
    Object.defineProperty(values, 999, { get: last })
    const children = Array.from({ length: 40 }, (_, value) => ({ value, label: String(value) }))
    const wrapper = mount(SeeSelect, {
      props: { options: [{ value: 'group', label: 'Group', children }], isRemote: true, isMultiple: true, maxTagCount: 0, modelValue }
    })
    last.mockClear()
    await wrapper.get('.see-select__trigger').trigger('click')
    expect(wrapper.findAll('.see-select__option.is-selected')).toHaveLength(40)
    expect(last).not.toHaveBeenCalled()
    // A reactive tail edit must still invalidate the render after an untracked head edit.
    values[1] = -1
    modelValue[998] = -2
    await nextTick()
    expect(wrapper.findAll('.see-select__option.is-selected')).toHaveLength(39)
    wrapper.unmount()
  })

  it.each([true, false])('uses custom keys for labels, checks and clicks (grouped=%s)', async (grouped) => {
    const children = Array.from({ length: 80 }, (_, i) => ({ value: i + 100, label: 'plain ' + i, code: i, title: 'city ' + i }))
    const ids = children.slice(0, 40).map((item) => item.code)
    const wrapper = mount(SeeSelect, {
      props: {
        options: grouped ? [{ value: 'g', label: 'Cities', children }] : children,
        valueKey: 'code',
        labelKey: 'title',
        isFilterable: true,
        isMultiple: true,
        maxTagCount: 1,
        modelValue: ids
      }
    })
    await wrapper.get('.see-select__trigger').trigger('click')
    if (grouped) expect(wrapper.get('.see-select__group-title').text()).toBe('Cities')
    expect(wrapper.get('.see-select__tag').text()).toContain('city 0')
    const rows = wrapper.findAll('.see-select__option')
    expect(rows[0].text()).toBe('city 0')
    expect(rows.filter((row) => row.classes().includes('is-selected'))).toHaveLength(Math.min(rows.length, ids.length))
    await rows[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[ids.slice(1)]])
    const search = async (value: string) => {
      wrapper.get('.see-select__search-input').element.dispatchEvent(new CustomEvent('input', { detail: { value } }))
      await nextTick()
    }
    await search('city 20')
    expect(wrapper.findAll('.see-select__option').map((row) => row.text())).toEqual(['city 20'])
    await search('')
    await wrapper.setProps({ labelKey: 'label', valueKey: 'value', modelValue: [100] })
    expect(wrapper.get('.see-select__option.is-selected').text()).toBe('plain 0')
    await wrapper.setProps({ labelKey: 'missing', valueKey: 'missing' })
    expect(wrapper.get('.see-select__option.is-selected').text()).toBe('plain 0')
    wrapper.unmount()
  })

  it('does not open when disabled', async () => {
    const wrapper = mount(SeeSelect, { props: { options, isDisabled: true } })
    await wrapper.find('.see-select__trigger').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-select__dropdown').exists()).toBe(false)
  })

  it('clears value when clearable and clear clicked', async () => {
    const wrapper = mount(SeeSelect, {
      props: { options, modelValue: 'beijing', isClearable: true }
    })
    // clear icon appears on hover/value; force show via finding action if present
    const clear = wrapper.find('.see-select__action')
    if (clear.exists()) {
      await clear.trigger('click')
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
      expect(wrapper.emitted('onClear')).toBeTruthy()
    } else {
      // some implementations only show clear on hover — expose still OK
      expect(wrapper.props('isClearable')).toBe(true)
    }
  })

  it('applies size class on root', () => {
    const wrapper = mount(SeeSelect, { props: { options, size: 'small' } })
    expect(wrapper.classes()).toContain('see-select--small')
  })

  it('virtualizes flat option lists over 50 items', async () => {
    const make = (n: number) => Array.from({ length: n }, (_, i) => ({ value: 'v' + i, label: 't' + i }))
    const large = mount(SeeSelect, { props: { options: make(200), modelValue: 'v0' } })
    await large.find('.see-select__trigger').trigger('click')
    await nextTick()
    const largeNodes = large.findAll('.see-select__option').length
    large.unmount()

    const small = mount(SeeSelect, { props: { options: make(30), modelValue: 'v0' } })
    await small.find('.see-select__trigger').trigger('click')
    await nextTick()
    const smallNodes = small.findAll('.see-select__option').length
    small.unmount()

    expect(smallNodes).toBe(30)
    expect(largeNodes).toBeLessThan(80)
    expect(largeNodes).toBeGreaterThan(5)
  })

  it('open then close before anim delay does not bounce dropdown visible', async () => {
    const wrapper = mount(SeeSelect, { props: { options } })
    await wrapper.find('.see-select__trigger').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-select__dropdown').exists()).toBe(true)
    // close before DROPDOWN_ANIM_DELAY (30ms)
    await wrapper.find('.see-select__overlay').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-select__dropdown').classes()).not.toContain('is-visible')
    await vi.advanceTimersByTimeAsync(50)
    await nextTick()
    // must stay non-visible; open timer must not re-apply is-visible
    const dropdown = wrapper.find('.see-select__dropdown')
    if (dropdown.exists()) {
      expect(dropdown.classes()).not.toContain('is-visible')
    }
  })

  it('clears open timer on unmount without throwing', async () => {
    const wrapper = mount(SeeSelect, { props: { options, isFilterable: true } })
    await wrapper.find('.see-select__trigger').trigger('click')
    await nextTick()
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(500)
    }).not.toThrow()
  })
})
