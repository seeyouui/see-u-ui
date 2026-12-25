/**
 * SeeTimeSelect 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端打开、选择、清空、触发区与选项的 tabindex、只读与父级 Form 禁用 / 只读、
 * 非法 step 与 start / end，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, defineComponent, h } from 'vue'
import SeeTimeSelect from '../../uni_modules/see-u-ui/components/see-time-select/see-time-select.vue'
import SeeForm from '../../uni_modules/see-u-ui/components/see-form/see-form.vue'

const PopupStub = defineComponent({
  name: 'SeePopup',
  props: { show: { type: Boolean, default: false } },
  emits: ['update:show', 'onOpen', 'onClose'],
  setup(props, { slots }) {
    return () => (props.show ? h('div', { class: 'stub-popup' }, slots.default ? slots.default() : []) : null)
  }
})
const mountTS = (props: Record<string, unknown> = {}) => mount(SeeTimeSelect, { props: props as any, global: { stubs: { SeePopup: PopupStub } } })
const texts = (w: ReturnType<typeof mount>) => w.findAll('.see-time-select__option').map((o) => o.find('.see-time-select__option-text').text())
const openPanel = async (w: ReturnType<typeof mount>) => {
  ;(w.vm as any).open()
  await nextTick()
}

describe('SeeTimeSelect (MP-WEIXIN)', () => {
  it('点击触发区打开面板，点击选项触发 update:modelValue 并关闭', async () => {
    const w = mountTS({ start: '09:00', end: '10:00' })
    await w.find('.see-time-select__trigger').trigger('tap')
    await nextTick()
    expect(w.find('.stub-popup').exists()).toBe(true)
    await w.findAll('.see-time-select__option')[1].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['09:30'])
    expect(w.find('.stub-popup').exists()).toBe(false)
  })

  it('点击清空按钮触发 onClear', async () => {
    const w = mountTS({ isClearable: true, modelValue: '10:00' })
    await w.find('.see-time-select__clear').trigger('tap')
    expect(w.emitted('onClear')).toHaveLength(1)
    expect(w.find('.stub-popup').exists()).toBe(false)
  })

  it('触发区可聚焦，禁用或只读时移出 Tab 顺序；选项使用 roving tabindex', async () => {
    expect(mountTS().find('.see-time-select__trigger').attributes('tabindex')).toBe('0')
    expect(mountTS({ isDisabled: true }).find('.see-time-select__trigger').attributes('tabindex')).toBe('-1')
    expect(mountTS({ isReadonly: true }).find('.see-time-select__trigger').attributes('tabindex')).toBe('-1')
    const w = mountTS({ start: '09:00', end: '10:00', modelValue: '09:30' })
    await openPanel(w)
    expect(w.findAll('.see-time-select__option').map((o) => o.attributes('tabindex'))).toEqual(['-1', '0', '-1'])
  })

  it('只读或父级 Form 禁用时不打开面板', async () => {
    const ro = mountTS({ isReadonly: true })
    await ro.find('.see-time-select__trigger').trigger('tap')
    expect(ro.find('.stub-popup').exists()).toBe(false)
    const w = mount(SeeForm, {
      props: { model: {}, isDisabled: true } as any,
      slots: { default: () => h(SeeTimeSelect) },
      global: { stubs: { SeePopup: PopupStub } }
    })
    await w.find('.see-time-select__trigger').trigger('tap')
    expect(w.find('.stub-popup').exists()).toBe(false)
  })

  it('step 非法或小于 1 时回退为 30 分钟', async () => {
    for (const step of [0, -5, 0.5, NaN]) {
      const w = mountTS({ start: '09:00', end: '10:00', step })
      await openPanel(w)
      expect(texts(w)).toEqual(['09:00', '09:30', '10:00'])
    }
  })

  it('start 晚于 end 时交换两者，start / end 非法时回退为默认值', async () => {
    const w = mountTS({ start: '11:00', end: '10:00' })
    await openPanel(w)
    expect(texts(w)).toEqual(['10:00', '10:30', '11:00'])
    const bad = mountTS({ start: '25:00', end: 'abc' })
    await openPanel(bad)
    expect(texts(bad)[0]).toBe('09:00')
    expect(texts(bad).at(-1)).toBe('18:00')
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mountTS()
    w.find('.see-time-select__trigger').element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await nextTick()
    expect(w.find('.stub-popup').exists()).toBe(false)
  })
})
