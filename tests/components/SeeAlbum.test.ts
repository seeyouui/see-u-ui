import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeAlbum from '../../uni_modules/see-u-ui/components/see-album/see-album.vue'

vi.mock('../../uni_modules/see-u-ui/components/see-image-preview/see-image-preview.vue', () => ({
  default: {
    name: 'SeeImagePreview',
    props: ['show', 'images', 'startPosition'],
    emits: ['update:show', 'onClose'],
    template: '<view class="mock-preview" />'
  }
}))

const urls = ['a.jpg', 'b.jpg', 'c.jpg', 'd.jpg', 'e.jpg']

describe('SeeAlbum', () => {
  it('renders grid items for urls', () => {
    const wrapper = mount(SeeAlbum, { props: { urls: urls.slice(0, 3) } })
    expect(wrapper.findAll('.see-album__item')).toHaveLength(3)
    expect(wrapper.attributes('role')).toBe('list')
  })

  it('uses single layout for one image', () => {
    const wrapper = mount(SeeAlbum, { props: { urls: ['a.jpg'] } })
    expect(wrapper.find('.see-album--single').exists()).toBe(true)
  })

  it('caps display with maxCount and shows +N', () => {
    const wrapper = mount(SeeAlbum, { props: { urls, maxCount: 3 } })
    expect(wrapper.findAll('.see-album__item')).toHaveLength(3)
    expect(wrapper.find('.see-album__more-text').text()).toBe('+2')
  })

  it('emits onClick and opens preview by default', async () => {
    const wrapper = mount(SeeAlbum, { props: { urls: urls.slice(0, 2) } })
    await wrapper.findAll('.see-album__item')[1].trigger('tap')
    expect(wrapper.emitted('onClick')?.[0]?.[0]).toEqual({ index: 1, url: 'b.jpg' })
    expect(wrapper.emitted('onPreviewOpen')?.[0]?.[0]).toBe(1)
  })

  it('skips preview when isPreview=false', async () => {
    const wrapper = mount(SeeAlbum, { props: { urls: urls.slice(0, 2), isPreview: false } })
    await wrapper.find('.see-album__item').trigger('tap')
    expect(wrapper.emitted('onClick')).toBeTruthy()
    expect(wrapper.emitted('onPreviewOpen')).toBeUndefined()
  })
})
