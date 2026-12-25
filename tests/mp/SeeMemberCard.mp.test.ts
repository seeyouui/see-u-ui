import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeMemberCard from '../../uni_modules/see-u-ui/components/see-member-card/see-member-card.vue'

describe('SeeMemberCard (MP-WEIXIN)', () => {
  it('renders points and handles card tap', async () => {
    const wrapper = mount(SeeMemberCard, { props: { level: 'MP 会员', points: 2680, theme: 'primary' } })
    expect(wrapper.find('.see-member-card__level').text()).toBe('MP 会员')
    expect(wrapper.find('.see-member-card__points-value').text()).toBe('2,680')
    expect(wrapper.classes()).toContain('see-member-card--primary')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    wrapper.unmount()
  })
})
