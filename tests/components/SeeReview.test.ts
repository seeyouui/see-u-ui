import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeReview from '../../uni_modules/see-u-ui/components/see-review/see-review.vue'

describe('SeeReview', () => {
  it('renders nickname, rounded stars, time, spec and content', () => {
    const wrapper = mount(SeeReview, {
      props: { nickname: '小明', rate: 3.6, time: '2026-12-18', spec: '白色', content: '很好' }
    })
    expect(wrapper.find('.see-review__name').text()).toBe('小明')
    expect(wrapper.findAll('.see-review__star--on')).toHaveLength(4)
    expect(wrapper.find('.see-review__time').text()).toBe('2026-12-18')
    expect(wrapper.find('.see-review__spec').text()).toContain('白色')
    expect(wrapper.find('.see-review__content').text()).toBe('很好')
    expect((wrapper.vm as any).stars).toBe(4)
  })

  it('anonymous hides nickname and shows fallback content, clamps rate', () => {
    const wrapper = mount(SeeReview, { props: { nickname: '小红', isAnonymous: true, rate: 9 } })
    expect(wrapper.find('.see-review__name').text()).not.toBe('小红')
    expect(wrapper.findAll('.see-review__star--on')).toHaveLength(5)
    expect(wrapper.find('.see-review__content').text().length).toBeGreaterThan(0)
    const hidden = mount(SeeReview, { props: { isRate: false } })
    expect(hidden.find('.see-review__stars').exists()).toBe(false)
  })

  it('emits image click without card click, like toggles, reply renders', async () => {
    const wrapper = mount(SeeReview, { props: { images: ['a.png', 'b.png'], reply: '谢谢', likeCount: 3 } })
    expect(wrapper.find('.see-review__reply-text').text()).toContain('谢谢')
    expect(wrapper.find('.see-review__like-text').text()).toContain('3')
    await wrapper.findAll('.see-review__image')[1].trigger('tap')
    expect(wrapper.emitted('onImageClick')?.[0]).toEqual([1, 'b.png'])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.find('.see-review__like').trigger('tap')
    expect(wrapper.emitted('onLike')?.[0]?.[0]).toBe(true)
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('liked state emits false and like can be hidden', async () => {
    const wrapper = mount(SeeReview, { props: { isLiked: true } })
    expect(wrapper.find('.see-review__like--on').exists()).toBe(true)
    await wrapper.find('.see-review__like').trigger('tap')
    expect(wrapper.emitted('onLike')?.[0]?.[0]).toBe(false)
    const hidden = mount(SeeReview, { props: { isLikeable: false } })
    expect(hidden.find('.see-review__like').exists()).toBe(false)
  })
})
