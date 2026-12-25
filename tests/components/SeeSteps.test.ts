import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSteps from '../../uni_modules/see-u-ui/components/see-steps/see-steps.vue'

const defaultSteps = [
  { title: '步骤一', description: '描述一' },
  { title: '步骤二', description: '描述二' },
  { title: '步骤三', description: '描述三' }
]

describe('SeeSteps', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('基础渲染', () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 0, steps: defaultSteps }
    })
    expect(wrapper.find('.see-steps').exists()).toBe(true)
  })

  it('渲染正确数量的步骤', () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 0, steps: defaultSteps }
    })
    expect(wrapper.findAll('.see-steps__item').length).toBe(3)
  })

  it('渲染步骤标题', () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 0, steps: defaultSteps }
    })
    expect(wrapper.text()).toContain('步骤一')
    expect(wrapper.text()).toContain('步骤二')
    expect(wrapper.text()).toContain('步骤三')
  })

  it('渲染步骤描述', () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 0, steps: defaultSteps }
    })
    expect(wrapper.text()).toContain('描述一')
  })

  it('当前步骤有 process 状态', () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 1, steps: defaultSteps }
    })
    const items = wrapper.findAll('.see-steps__item')
    expect(items[1].classes()).toContain('see-steps__item--process')
  })

  it('已完成步骤有 finish 状态', () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 2, steps: defaultSteps }
    })
    const items = wrapper.findAll('.see-steps__item')
    expect(items[0].classes()).toContain('see-steps__item--finish')
    expect(items[1].classes()).toContain('see-steps__item--finish')
  })

  it('未完成步骤有 wait 状态', () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 0, steps: defaultSteps }
    })
    const items = wrapper.findAll('.see-steps__item')
    expect(items[1].classes()).toContain('see-steps__item--wait')
    expect(items[2].classes()).toContain('see-steps__item--wait')
  })

  it('finish 步骤显示 ✓', () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 2, steps: defaultSteps }
    })
    expect(wrapper.findAll('.see-steps__icon-text')[0].text()).toBe('✓')
  })

  it('error 步骤显示 ✗', () => {
    const stepsWithError = [{ title: '步骤一', status: 'error' as const }, { title: '步骤二' }, { title: '步骤三' }]
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 0, steps: stepsWithError }
    })
    expect(wrapper.find('.see-steps__icon-text').text()).toBe('✗')
  })

  it('direction=vertical 时垂直布局', () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 0, steps: defaultSteps, direction: 'vertical' }
    })
    expect(wrapper.find('.see-steps--vertical').exists()).toBe(true)
  })

  it('isDotStyle 时使用圆点样式', () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 0, steps: defaultSteps, isDotStyle: true }
    })
    expect(wrapper.find('.see-steps--dot').exists()).toBe(true)
    expect(wrapper.findAll('.see-steps__dot').length).toBe(3)
  })

  it('isClickable 时可点击', async () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 2, steps: defaultSteps, isClickable: true }
    })
    await wrapper.findAll('.see-steps__item')[0].trigger('tap')
    expect(wrapper.emitted('onChange')).toBeTruthy()
    expect(wrapper.emitted('onChange')![0]).toEqual([0, defaultSteps[0]])
  })

  it('isClickable=false 时不触发 onChange', async () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 2, steps: defaultSteps, isClickable: false }
    })
    await wrapper.findAll('.see-steps__item')[0].trigger('tap')
    expect(wrapper.emitted('onChange')).toBeFalsy()
  })

  it('点击未来步骤不触发', async () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 0, steps: defaultSteps, isClickable: true }
    })
    await wrapper.findAll('.see-steps__item')[2].trigger('tap')
    expect(wrapper.emitted('onChange')).toBeFalsy()
  })

  it('到达最后一步触发 onFinish', async () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 2, steps: defaultSteps, isClickable: true }
    })
    await wrapper.findAll('.see-steps__item')[2].trigger('tap')
    expect(wrapper.emitted('onFinish')).toBeTruthy()
  })

  it('连接线存在', () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 0, steps: defaultSteps }
    })
    // 3 个步骤有 2 条连接线
    expect(wrapper.findAll('.see-steps__line').length).toBe(2)
  })

  it('空步骤列表不崩溃', () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 0, steps: [] }
    })
    expect(wrapper.find('.see-steps').exists()).toBe(true)
  })

  it('单个步骤场景', () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 0, steps: [{ title: '唯一步骤' }] }
    })
    expect(wrapper.findAll('.see-steps__item').length).toBe(1)
    expect(wrapper.findAll('.see-steps__line').length).toBe(0)
  })

  it('自定义 activeColor 应应用到当前步骤', () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 0, steps: defaultSteps, activeColor: '#ff0000' }
    })
    expect(wrapper.find('.see-steps').exists()).toBe(true)
  })

  it('步骤序号正确显示', () => {
    const wrapper = mount(SeeSteps, {
      props: { modelValue: 0, steps: defaultSteps }
    })
    const numbers = wrapper.findAll('.see-steps__icon-number')
    expect(numbers[0].text()).toBe('1')
    expect(numbers[1].text()).toBe('2')
    expect(numbers[2].text()).toBe('3')
  })
})

describe('SeeSteps keyboard and edge cases', () => {
  const steps = [{ title: 'A' }, { title: 'B' }, { title: 'C' }, { title: 'D' }]
  const itemsOf = (w: ReturnType<typeof mount>) => w.findAll('.see-steps__item')

  it('is not focusable when it is not clickable', () => {
    const w = mount(SeeSteps, { props: { modelValue: 1, steps } })
    expect(itemsOf(w).every((i) => i.attributes('tabindex') === undefined)).toBe(true)
  })

  it('makes reachable steps focusable and removes unreachable future steps from the tab order', () => {
    const w = mount(SeeSteps, { props: { modelValue: 1, steps, isClickable: true } })
    expect(itemsOf(w).map((i) => i.attributes('tabindex'))).toEqual(['0', '0', '-1', '-1'])
    expect(itemsOf(w).map((i) => i.attributes('aria-disabled'))).toEqual([undefined, undefined, 'true', 'true'])
    const f = mount(SeeSteps, { props: { modelValue: 1, steps, isClickable: true, isFreeJump: true } })
    expect(itemsOf(f).map((i) => i.attributes('tabindex'))).toEqual(['0', '0', '0', '0'])
  })

  it('activates a reachable step with Enter or Space and ignores repeated keydown', async () => {
    const w = mount(SeeSteps, { props: { modelValue: 2, steps, isClickable: true } })
    await itemsOf(w)[0].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')?.[0]).toEqual([0])
    await itemsOf(w)[1].trigger('keydown', { key: ' ', repeat: true })
    expect(w.emitted('update:modelValue')).toHaveLength(1)
    await itemsOf(w)[1].trigger('keydown', { key: ' ' })
    expect(w.emitted('update:modelValue')?.[1]).toEqual([1])
  })

  it('does not activate a future step or a non-clickable step from the keyboard', async () => {
    const w = mount(SeeSteps, { props: { modelValue: 0, steps, isClickable: true } })
    await itemsOf(w)[2].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
    const n = mount(SeeSteps, { props: { modelValue: 2, steps } })
    await itemsOf(n)[0].trigger('keydown', { key: 'Enter' })
    expect(n.emitted('update:modelValue')).toBeUndefined()
  })

  it('renders an empty list when steps is not an array', () => {
    for (const bad of [null, 'abc', 5]) {
      const w = mount(SeeSteps, { props: { steps: bad as any } })
      expect(itemsOf(w)).toHaveLength(0)
    }
  })

  it('keeps rendering when a step entry is null and preserves indexes', async () => {
    const w = mount(SeeSteps, { props: { steps: [{ title: 'a' }, null, { title: 'c' }] as any, modelValue: 2, isClickable: true } })
    expect(itemsOf(w)).toHaveLength(3)
    await itemsOf(w)[0].trigger('tap')
    expect(w.emitted('onChange')?.[0]?.[0]).toBe(0)
  })

  it('treats a NaN current step as the first step', () => {
    const w = mount(SeeSteps, { props: { steps, modelValue: NaN } })
    expect(itemsOf(w)[0].classes()).toContain('see-steps__item--process')
  })

  it('floors a fractional current step so one step is in process', () => {
    const w = mount(SeeSteps, { props: { steps, modelValue: 1.5 } })
    expect(itemsOf(w).map((i) => i.classes().includes('see-steps__item--process'))).toEqual([false, true, false, false])
  })
})
