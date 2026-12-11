import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import SeeAvatarGroup from '../../uni_modules/see-u-ui/components/see-avatar-group/see-avatar-group.vue'

const SeeAvatarStub = defineComponent({
  name: 'SeeAvatar',
  props: {
    src: String,
    text: String,
    icon: String,
    size: [String, Number],
    shape: String,
    bgColor: String,
    color: String,
    ariaLabel: String
  },
  setup: (props) => () => h('view', { class: 'see-avatar-stub' }, props.text || props.src || 'icon')
})

const mountGroup = (props: Record<string, unknown> = {}) =>
  mount(SeeAvatarGroup, {
    props,
    global: { stubs: { 'see-avatar': SeeAvatarStub } }
  })

const list = [{ text: 'A' }, { text: 'B' }, { text: 'C' }, { text: 'D' }, { text: 'E' }, { text: 'F' }]

describe('SeeAvatarGroup', () => {
  it('renders avatars within max without overflow', () => {
    const wrapper = mountGroup({ avatars: list.slice(0, 3), max: 5 })
    expect(wrapper.find('.see-avatar-group').attributes('role')).toBe('group')
    expect(wrapper.findAll('.see-avatar-group__item')).toHaveLength(3)
    expect(wrapper.find('.see-avatar-group__overflow').exists()).toBe(false)
  })

  it('shows overflow badge when exceeding max', () => {
    const wrapper = mountGroup({ avatars: list, max: 3 })
    // max-1 visible + overflow
    expect(wrapper.findAll('.see-avatar-group__item')).toHaveLength(3)
    expect(wrapper.find('.see-avatar-group__overflow').exists()).toBe(true)
    expect(wrapper.find('.see-avatar-stub').exists()).toBe(true)
  })

  it('emits onClick with index', async () => {
    const wrapper = mountGroup({ avatars: list.slice(0, 2) })
    await wrapper.findAll('.see-avatar-group__item')[1].trigger('tap')
    expect(wrapper.emitted('onClick')?.[0]?.[0]).toBe(1)
  })

  it('emits onClick -1 for overflow', async () => {
    const wrapper = mountGroup({ avatars: list, max: 3 })
    await wrapper.find('.see-avatar-group__overflow').trigger('tap')
    expect(wrapper.emitted('onClick')?.[0]?.[0]).toBe(-1)
  })
})
