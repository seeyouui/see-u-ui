import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, inject, nextTick, onMounted, ref, shallowReactive } from 'vue'
import SeeRadio from '../../uni_modules/see-u-ui/components/see-radio/see-radio.vue'
import SeeRadioGroup from '../../uni_modules/see-u-ui/components/see-radio-group/see-radio-group.vue'
import type { RadioGroupItem } from '../../uni_modules/see-u-ui/components/see-radio/type'
import { radioGroupKey } from '../../uni_modules/see-u-ui/utils/shared/form-keys'

describe('SeeRadio', () => {
  it('renders radio role', () => {
    const wrapper = mount(SeeRadio, { props: { label: 'x' } })
    expect(wrapper.attributes('role')).toBe('radio')
    expect(wrapper.attributes('aria-checked')).toBe('false')
  })

  it('checks when modelValue matches label', () => {
    const wrapper = mount(SeeRadio, { props: { label: 'on', modelValue: 'on' } })
    expect(wrapper.attributes('aria-checked')).toBe('true')
    expect(wrapper.classes()).toContain('is-checked')
  })

  it('emits update when used standalone', async () => {
    const wrapper = mount(SeeRadio, { props: { label: 'a', modelValue: '' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['a'])
    expect(wrapper.emitted('onChange')?.[0]).toEqual(['a'])
  })

  it('does not select when disabled', async () => {
    const wrapper = mount(SeeRadio, { props: { label: 'a', isDisabled: true } })
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('applies size class', () => {
    const wrapper = mount(SeeRadio, { props: { label: 's', size: 'small' } })
    expect(wrapper.classes()).toContain('see-radio--small')
  })
})

describe('SeeRadioGroup', () => {
  it('renders radiogroup and updates selection', async () => {
    const wrapper = mount(SeeRadioGroup, {
      props: { modelValue: 'a' },
      slots: {
        default: () => [h(SeeRadio, { label: 'a' }, () => 'A'), h(SeeRadio, { label: 'b' }, () => 'B')]
      }
    })
    expect(wrapper.attributes('role')).toBe('radiogroup')
    const items = wrapper.findAllComponents(SeeRadio)
    expect(items[0].attributes('aria-checked')).toBe('true')
    await items[1].trigger('click')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['b'])
    expect(wrapper.emitted('onChange')?.[0]).toEqual(['b'])
  })

  it('disables children when group disabled', async () => {
    const wrapper = mount(SeeRadioGroup, {
      props: { modelValue: 'a', isDisabled: true },
      slots: {
        default: () => [h(SeeRadio, { label: 'a' }), h(SeeRadio, { label: 'b' })]
      }
    })
    await wrapper.findAllComponents(SeeRadio)[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })
})

describe('SeeRadio keyboard, focus and form state', () => {
  const group = (props: Record<string, unknown>, children?: any[]) =>
    mount(SeeRadioGroup, {
      attachTo: document.body,
      props,
      slots: {
        default: () =>
          children || [
            h(SeeRadio, { label: 'a' }, () => 'a'),
            h(SeeRadio, { label: 'b', isDisabled: true }, () => 'b'),
            h(SeeRadio, { label: 'c' }, () => 'c'),
            h(SeeRadio, { label: 'd' }, () => 'd')
          ]
      }
    })

  it('is focusable standalone and removed from the tab order when disabled', () => {
    expect(mount(SeeRadio, { props: { label: 'a' } }).attributes('tabindex')).toBe('0')
    expect(mount(SeeRadio, { props: { label: 'a', isDisabled: true } }).attributes('tabindex')).toBe('-1')
  })

  it('uses a roving tabindex in a group', async () => {
    const g = group({ modelValue: 'c' })
    await nextTick()
    await nextTick()
    expect(g.findAll('.see-radio').map((i) => i.attributes('tabindex'))).toEqual(['-1', '-1', '0', '-1'])
    await g.setProps({ modelValue: '' })
    await nextTick()
    expect(g.findAll('.see-radio').map((i) => i.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
  })

  it('looks up the tab stop once per group when the selection changes', async () => {
    let reads = 0
    const probe = {
      setup() {
        const group = inject(radioGroupKey)
        onMounted(() =>
          group.register({
            get label() {
              reads++
              return 'unavailable'
            },
            isUnavailable: () => true,
            focus: () => {}
          })
        )
        return () => null
      }
    }
    const g = group({ modelValue: 0 }, [h(probe), ...Array.from({ length: 25 }, (_, label) => h(SeeRadio, { label }))])
    await nextTick()
    reads = 0
    await g.setProps({ modelValue: 24 })
    expect(g.find('[tabindex="0"]').attributes('aria-label')).toBe('24')
    expect(reads).toBe(1)
    g.unmount()
  })

  it('keeps registration order across slot moves and tracks disabled, renamed and removed duplicate labels', async () => {
    const rows = ref([
      { key: 'first', label: -0, isDisabled: true },
      { key: 'second', label: 0, isDisabled: false },
      { key: 'third', label: 0, isDisabled: false },
      { key: 'nan', label: NaN, isDisabled: false }
    ])
    const g = mount(SeeRadioGroup, {
      props: { modelValue: 0 },
      slots: { default: () => rows.value.map((row) => h(SeeRadio, { ...row }, () => row.key)) }
    })
    const check = async (target: string) => {
      await nextTick()
      expect(g.findAll('[tabindex="0"]').map((node) => node.text())).toEqual([target])
    }
    await check('second')
    rows.value.reverse()
    await check('second')
    rows.value[3].isDisabled = false
    await check('first')
    rows.value[3].label = 1
    await check('second')
    rows.value.splice(2, 1)
    await check('third')
    await g.setProps({ modelValue: NaN })
    await check('first')
    expect(g.find('[aria-checked="true"]').exists()).toBe(false)
    await g.find('[tabindex="0"]').trigger('keydown', { key: 'ArrowRight' })
    expect(g.emitted('update:modelValue')).toEqual([[0]])
    g.unmount()
  })

  it('supports a group context that only exposes the original item list', async () => {
    const items = shallowReactive<RadioGroupItem[]>([])
    const legacy = { modelValue: 'b', items, register: (item: RadioGroupItem) => items.push(item) }
    const host = { render: () => ['a', 'b'].map((label) => h(SeeRadio, { label })) }
    const w = mount(host, { global: { provide: { [radioGroupKey]: legacy } } })
    await nextTick()
    expect(w.findAll('.see-radio').map((r) => r.attributes('tabindex'))).toEqual(['-1', '0'])
    w.unmount()
  })

  it('selects with Enter and Space on H5 and prevents the default Space scroll', async () => {
    const w = mount(SeeRadio, { props: { label: 'a', modelValue: '' } })
    let prevented = false
    await w.trigger('keydown', { key: ' ', preventDefault: () => (prevented = true) })
    expect(prevented).toBe(true)
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['a'])
    const g = group({ modelValue: 'a' })
    await nextTick()
    await g.findAll('.see-radio')[2].trigger('keydown', { key: 'Enter' })
    expect(g.emitted('update:modelValue')?.[0]).toEqual(['c'])
  })

  it('moves selection with arrow keys, skipping disabled items, and wraps around', async () => {
    const g = group({ modelValue: 'a' })
    await nextTick()
    const items = g.findAll('.see-radio')
    await items[0].trigger('keydown', { key: 'ArrowDown' })
    expect(g.emitted('update:modelValue')?.[0]).toEqual(['c'])
    await g.setProps({ modelValue: 'c' })
    await items[2].trigger('keydown', { key: 'ArrowRight' })
    expect(g.emitted('update:modelValue')?.[1]).toEqual(['d'])
    await g.setProps({ modelValue: 'd' })
    await items[3].trigger('keydown', { key: 'ArrowDown' })
    expect(g.emitted('update:modelValue')?.[2]).toEqual(['a'])
    await g.setProps({ modelValue: 'a' })
    await items[0].trigger('keydown', { key: 'ArrowUp' })
    expect(g.emitted('update:modelValue')?.[3]).toEqual(['d'])
    await items[0].trigger('keydown', { key: 'End' })
    expect(g.emitted('update:modelValue')?.[4]).toEqual(['d'])
  })

  it('moves focus to the newly selected radio', async () => {
    const g = group({ modelValue: 'a' })
    await nextTick()
    await g.findAll('.see-radio')[0].trigger('keydown', { key: 'ArrowRight' })
    await nextTick()
    await nextTick()
    expect(document.activeElement?.textContent).toBe('c')
  })

  it('does not change selection from the keyboard when the group is readonly', async () => {
    const g = group({ modelValue: 'a', isReadonly: true })
    await nextTick()
    const items = g.findAll('.see-radio')
    expect(items[0].attributes('aria-readonly')).toBe('true')
    expect(items[0].attributes('tabindex')).toBe('-1')
    await items[0].trigger('keydown', { key: 'ArrowDown' })
    await items[2].trigger('keydown', { key: 'Enter' })
    expect(g.emitted('update:modelValue')).toBeUndefined()
  })

  it('does not re-emit when the already selected radio is chosen from the keyboard', async () => {
    const g = group({ modelValue: 'a' })
    await nextTick()
    await g.findAll('.see-radio')[0].trigger('keydown', { key: 'Enter' })
    expect(g.emitted('update:modelValue')).toBeUndefined()
  })

  it('respects readonly inherited from a parent form', async () => {
    const { defineComponent, provide } = await import('vue')
    const { formKey } = await import('../../uni_modules/see-u-ui/utils/shared/form-keys')
    const Host = defineComponent({
      components: { SeeRadioGroup, SeeRadio },
      setup() {
        provide(formKey, { props: { isReadonly: true } } as any)
      },
      template: '<view><SeeRadioGroup modelValue="a"><SeeRadio label="a" /><SeeRadio label="c" /></SeeRadioGroup><SeeRadio label="z" /></view>'
    })
    const w = mount(Host)
    await nextTick()
    const radios = w.findAll('.see-radio')
    expect(radios[1].attributes('aria-disabled')).toBe('true')
    expect(radios[1].attributes('aria-readonly')).toBe('true')
    await radios[1].trigger('click')
    await radios[2].trigger('click')
    expect(w.findComponent(SeeRadioGroup).emitted('update:modelValue')).toBeUndefined()
    expect(w.findAllComponents(SeeRadio)[2].emitted('update:modelValue')).toBeUndefined()
  })
})
