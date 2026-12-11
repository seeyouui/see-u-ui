import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTabbar from '../../uni_modules/see-u-ui/components/see-tabbar/see-tabbar.vue'
import SeeRate from '../../uni_modules/see-u-ui/components/see-rate/see-rate.vue'
import SeeSteps from '../../uni_modules/see-u-ui/components/see-steps/see-steps.vue'
import SeeSwipeAction from '../../uni_modules/see-u-ui/components/see-swipe-action/see-swipe-action.vue'

describe('a11y nav / feedback', () => {
  it('SeeTabbar exposes navigation / tablist / tab semantics', () => {
    const wrapper = mount(SeeTabbar, {
      props: {
        modelValue: 'home',
        tabs: [
          { name: 'home', text: '首页', icon: '🏠' },
          { name: 'mine', text: '我的', icon: '👤', isDisabled: true }
        ]
      }
    })
    expect(wrapper.find('.see-tabbar').attributes('role')).toBe('navigation')
    expect(wrapper.find('.see-tabbar__content').attributes('role')).toBe('tablist')
    const items = wrapper.findAll('.see-tabbar__item')
    expect(items[0].attributes('role')).toBe('tab')
    expect(items[0].attributes('aria-selected')).toBe('true')
    expect(items[0].attributes('aria-label')).toBe('首页')
    expect(items[1].attributes('aria-selected')).toBe('false')
    expect(items[1].attributes('aria-disabled')).toBe('true')
  })

  it('SeeRate exposes slider value bounds', async () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 3, count: 5 } })
    const root = wrapper.find('.see-rate')
    expect(root.attributes('role')).toBe('slider')
    expect(root.attributes('aria-valuemin')).toBe('0')
    expect(root.attributes('aria-valuemax')).toBe('5')
    expect(root.attributes('aria-valuenow')).toBe('3')
    expect(root.attributes('aria-label')).toBe('评分')
    await wrapper.setProps({ isDisabled: true, modelValue: 1 })
    expect(wrapper.find('.see-rate').attributes('aria-disabled')).toBe('true')
    expect(wrapper.find('.see-rate').attributes('aria-valuenow')).toBe('1')
  })

  it('SeeSteps marks the current step with aria-current', () => {
    const wrapper = mount(SeeSteps, {
      props: {
        modelValue: 1,
        steps: [{ title: '步骤一' }, { title: '步骤二' }, { title: '步骤三' }]
      }
    })
    expect(wrapper.find('.see-steps').attributes('role')).toBe('list')
    const items = wrapper.findAll('.see-steps__item')
    expect(items[0].attributes('role')).toBe('listitem')
    expect(items[0].attributes('aria-current')).toBeUndefined()
    expect(items[1].attributes('aria-current')).toBe('step')
    expect(items[1].attributes('aria-label')).toBe('步骤二')
  })

  it('SeeSwipeAction buttons expose role=button and labels', () => {
    const wrapper = mount(SeeSwipeAction, {
      props: {
        rightActions: [
          { text: '删除', style: 'danger' },
          { text: '置顶', isDisabled: true }
        ]
      },
      slots: { default: '<text>内容</text>' }
    })
    expect(wrapper.find('.see-swipe-action').attributes('aria-disabled')).toBe('false')
    const buttons = wrapper.findAll('.see-swipe-action__btn')
    expect(buttons.length).toBe(2)
    expect(buttons[0].attributes('role')).toBe('button')
    expect(buttons[0].attributes('aria-label')).toBe('删除')
    expect(buttons[1].attributes('aria-disabled')).toBe('true')
  })
})
