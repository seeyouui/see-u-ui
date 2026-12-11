import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeBarrage from '../../uni_modules/see-u-ui/components/see-barrage/see-barrage.vue'

describe('SeeBarrage', () => {
  it('renders list items into tracks', () => {
    const wrapper = mount(SeeBarrage, {
      props: {
        list: [{ text: '你好' }, { text: 'SeeYouUI', color: '#3c9cff' }],
        rows: 3,
        autoPlay: true
      }
    })
    expect(wrapper.find('.see-barrage').attributes('role')).toBe('marquee')
    expect(wrapper.findAll('.see-barrage__item').length).toBe(2)
    expect(wrapper.text()).toContain('SeeYouUI')
  })

  it('exposes add to append barrage', async () => {
    const wrapper = mount(SeeBarrage, {
      props: { list: [], autoPlay: false }
    })
    const vm = wrapper.vm as unknown as { add: (item: string | { text: string; color?: string; speed?: number }) => void }
    vm.add('动态弹幕')
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('动态弹幕')
    vm.add({ text: '带颜色', color: 'red' })
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.see-barrage__item').length).toBe(2)
  })

  it('applies paused class when isPaused', () => {
    const wrapper = mount(SeeBarrage, {
      props: { list: [{ text: '暂停' }], isPaused: true }
    })
    expect(wrapper.find('.see-barrage__item--paused').exists()).toBe(true)
  })
})
