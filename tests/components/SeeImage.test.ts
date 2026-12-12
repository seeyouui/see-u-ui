import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeImage from '../../uni_modules/see-u-ui/components/see-image/see-image.vue'

vi.mock('../../uni_modules/see-u-ui/locale', () => ({
  useI18n: () => ({
    t: (k: string) => k
  })
}))

describe('SeeImage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders wrapper and starts in loading state', () => {
    const wrapper = mount(SeeImage, {
      props: { src: 'https://www.seeuui.cn/logo.png', width: '80px', height: '80px' }
    })
    expect(wrapper.find('.see-image-wrapper').exists()).toBe(true)
    expect(wrapper.find('.see-image-loading').exists()).toBe(true)
  })

  it('emits onLoad and hides loading after image load', async () => {
    const wrapper = mount(SeeImage, {
      props: { src: 'https://www.seeuui.cn/logo.png' }
    })
    await wrapper.find('image').trigger('load')
    expect(wrapper.emitted('onLoad')).toBeTruthy()
    expect(wrapper.find('.see-image-loading').exists()).toBe(false)
  })

  it('emits onError and shows error text when load fails', async () => {
    const wrapper = mount(SeeImage, {
      props: { src: 'bad.png', errorText: '失败了' }
    })
    await wrapper.find('image').trigger('error')
    expect(wrapper.emitted('onError')).toBeTruthy()
    expect(wrapper.find('.see-image-error').exists()).toBe(true)
    expect(wrapper.text()).toContain('失败了')
  })

  it('emits onClick and calls previewImage when previewMode', async () => {
    const wrapper = mount(SeeImage, {
      props: { src: 'https://www.seeuui.cn/logo.png', previewMode: true }
    })
    await wrapper.find('.see-image-container').trigger('click')
    expect(wrapper.emitted('onClick')).toBeTruthy()
    expect(uni.previewImage).toHaveBeenCalled()
  })

  it('emits onLongpress', async () => {
    const wrapper = mount(SeeImage, {
      props: { src: 'https://www.seeuui.cn/logo.png' }
    })
    await wrapper.find('image').trigger('longpress')
    expect(wrapper.emitted('onLongpress')).toBeTruthy()
  })

  it('applies radius width height and mask', async () => {
    const wrapper = mount(SeeImage, {
      props: {
        src: 'https://www.seeuui.cn/logo.png',
        width: '120px',
        height: '90px',
        radius: 8,
        showMask: true,
        maskColor: '#111',
        maskOpacity: 0.5
      }
    })
    const container = wrapper.find('.see-image-container')
    const style = container.attributes('style') || ''
    expect(style).toContain('120px')
    expect(style).toContain('90px')
    expect(style).toContain('8px')
    expect(wrapper.find('.see-image-mask').exists()).toBe(true)
  })

  it('exposes reload / getLoadingState / getErrorState', async () => {
    const wrapper = mount(SeeImage, {
      props: { src: 'https://www.seeuui.cn/logo.png' }
    })
    const vm = wrapper.vm as unknown as {
      reload: () => void
      getLoadingState: () => boolean
      getErrorState: () => boolean
    }
    expect(typeof vm.reload).toBe('function')
    expect(vm.getLoadingState()).toBe(true)
    await wrapper.find('image').trigger('load')
    expect(vm.getLoadingState()).toBe(false)
    expect(vm.getErrorState()).toBe(false)
    vm.reload()
    await nextTick()
    expect(vm.getLoadingState()).toBe(true)
  })

  it('reloads when src changes', async () => {
    const wrapper = mount(SeeImage, {
      props: { src: 'a.png' }
    })
    await wrapper.find('image').trigger('load')
    await wrapper.setProps({ src: 'b.png' })
    await nextTick()
    const vm = wrapper.vm as unknown as { getLoadingState: () => boolean }
    expect(vm.getLoadingState()).toBe(true)
  })
})
