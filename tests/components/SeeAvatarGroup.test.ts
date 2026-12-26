import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { SeeAvatarGroup } from '../../uni_modules/see-u-ui/components/see-avatar-group'

const mountGroup = (props: Record<string, unknown> = {}) => mount(SeeAvatarGroup, { props })

const list = [{ text: 'A' }, { text: 'B' }, { text: 'C' }, { text: 'D' }, { text: 'E' }, { text: 'F' }]

describe('SeeAvatarGroup', () => {
  it('renders avatars within max without overflow', () => {
    const wrapper = mountGroup({ avatars: list.slice(0, 3), max: 5 })
    expect(wrapper.find('.see-avatar-group').attributes('role')).toBe('group')
    expect(wrapper.findAll('.see-avatar-group__item')).toHaveLength(3)
    expect(wrapper.find('.see-avatar-group__overflow').exists()).toBe(false)
  })

  it('reserves a slot for the badge and counts every hidden avatar', async () => {
    const wrapper = mountGroup({ avatars: list, max: 3 })
    expect(wrapper.findAll('.see-avatar-group__item')).toHaveLength(3)
    expect(wrapper.findAll('.see-avatar')).toHaveLength(3)
    expect(wrapper.get('.see-avatar-group__overflow').text()).toBe('+4')
    await wrapper.setProps({ max: list.length })
    expect(wrapper.findAll('.see-avatar')).toHaveLength(list.length)
    expect(wrapper.find('.see-avatar-group__overflow').exists()).toBe(false)
  })

  it.each([1, 0, -3])('keeps at least one slot when max is %i', async (max) => {
    const wrapper = mountGroup({ avatars: list, max })
    expect(wrapper.findAll('.see-avatar')).toHaveLength(1)
    expect(wrapper.get('.see-avatar-group__overflow').text()).toBe('+6')
    await wrapper.setProps({ avatars: list.slice(0, 1) })
    expect(wrapper.find('.see-avatar-group__overflow').exists()).toBe(false)
    expect(wrapper.get('.see-avatar__text').text()).toBe('A')
  })

  it.each([12, 123, 1234])('preserves +%i while abbreviating regular names', (hidden) => {
    const avatars = Array.from({ length: hidden + 2 }, () => ({ text: 'Alice' }))
    const wrapper = mountGroup({ avatars, max: 3 })
    expect(wrapper.get('.see-avatar__text').text()).toBe('AL')
    expect(wrapper.get('.see-avatar-group__overflow').text()).toBe('+' + hidden)
  })

  it('renders nested avatar icons without global component registration', () => {
    const wrapper = mountGroup({ avatars: [{ icon: '★' }, { text: 'A' }] })
    expect(wrapper.get('.see-icon__text').text()).toBe('★')
    expect(wrapper.get('.see-avatar__text').text()).toBe('A')
  })

  it('emits onClick with index', async () => {
    const wrapper = mountGroup({ avatars: list.slice(0, 2) })
    await wrapper.findAll('.see-avatar-group__item')[1].trigger('tap')
    expect(wrapper.emitted('onClick')?.[0]?.[0]).toBe(1)
  })

  it('emits onClick -1 for overflow', async () => {
    const wrapper = mountGroup({ avatars: list, max: 3 })
    await wrapper.find('.see-avatar-group__overflow').trigger('tap')
    expect(wrapper.emitted('onClick')).toEqual([[-1, null]])
  })
})
