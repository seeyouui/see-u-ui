import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTaskCard from '../../uni_modules/see-u-ui/components/see-task-card/see-task-card.vue'

describe('SeeTaskCard (MP-WEIXIN)', () => {
  it('renders progress and handles action tap', async () => {
    const wrapper = mount(SeeTaskCard, { props: { title: 'MP 任务', current: 1, target: 4, status: 'claimable' } })
    expect(wrapper.find('.see-task-card__progress-text').text()).toBe('1/4')
    expect((wrapper.vm as any).percent).toBe(25)
    await wrapper.find('.see-task-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['claimable']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })
})
