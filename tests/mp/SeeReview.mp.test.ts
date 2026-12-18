import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeReview from '../../uni_modules/see-u-ui/components/see-review/see-review.vue'

describe('SeeReview (MP-WEIXIN)', () => {
  it('renders content and emits like tap', async () => {
    const wrapper = mount(SeeReview, { props: { nickname: 'MP 用户', rate: 5, content: 'MP 评价' } })
    expect(wrapper.find('.see-review__name').text()).toBe('MP 用户')
    expect(wrapper.find('.see-review__content').text()).toBe('MP 评价')
    expect(wrapper.findAll('.see-review__star--on')).toHaveLength(5)
    await wrapper.find('.see-review__like').trigger('tap')
    expect(wrapper.emitted('onLike')?.[0]?.[0]).toBe(true)
    wrapper.unmount()
  })
})
