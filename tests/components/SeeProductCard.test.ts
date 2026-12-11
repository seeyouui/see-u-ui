import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeProductCard from '../../uni_modules/see-u-ui/components/see-product-card/see-product-card.vue'

describe('SeeProductCard', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('renders title price tags and num', async () => {
    const wrapper = mount(SeeProductCard, {
      props: {
        title: 'T恤',
        desc: '纯棉',
        thumb: 'https://example.com/a.png',
        price: 89,
        originPrice: 129,
        num: 2,
        tags: ['包邮', '热销']
      }
    })
    await nextTick()
    expect(wrapper.find('.see-product-card').attributes('role')).toBe('article')
    expect(wrapper.find('.see-product-card__title').text()).toBe('T恤')
    expect(wrapper.find('.see-product-card__desc').text()).toBe('纯棉')
    expect(wrapper.find('.see-product-card__price').text()).toContain('89')
    expect(wrapper.find('.see-product-card__origin').text()).toContain('129')
    expect(wrapper.find('.see-product-card__num').text()).toBe('x2')
    expect(wrapper.findAll('.see-product-card__tag').length).toBe(2)
  })

  it('emits onClick', async () => {
    const wrapper = mount(SeeProductCard, {
      props: { title: 'A', isClickable: true }
    })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeTruthy()
  })

  it('does not emit onClick when not clickable', async () => {
    const wrapper = mount(SeeProductCard, {
      props: { title: 'A', isClickable: false }
    })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeFalsy()
  })

  it('supports footer slot', async () => {
    const wrapper = mount(SeeProductCard, {
      props: { title: 'A' },
      slots: { footer: '<div class="f">footer</div>' }
    })
    expect(wrapper.find('.f').exists()).toBe(true)
  })
})
