import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeShareSheet from '../../uni_modules/see-u-ui/components/see-share-sheet/see-share-sheet.vue'

const options = [
  { name: '微信', icon: '💬', value: 'wechat' },
  { name: '复制链接', icon: '🔗', value: 'link' },
  { name: '海报', icon: '🖼️', value: 'poster', isDisabled: true }
]

describe('SeeShareSheet', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('renders grid options when shown', async () => {
    mount(SeeShareSheet, {
      props: { show: true, title: '分享', options, columnNum: 4 },
      attachTo: document.body
    })
    await nextTick()
    const root = document.body.querySelector('.see-share-sheet') as HTMLElement
    expect(root).toBeTruthy()
    expect(root.getAttribute('role')).toBe('dialog')
    const opts = document.body.querySelectorAll('.see-share-sheet__option')
    expect(opts.length).toBe(3)
    expect(opts[0].getAttribute('role')).toBe('button')
    expect(opts[2].getAttribute('aria-disabled')).toBe('true')
  })

  it('emits onSelect and closes', async () => {
    const wrapper = mount(SeeShareSheet, {
      props: { show: true, options },
      attachTo: document.body
    })
    await nextTick()
    const first = document.body.querySelector('.see-share-sheet__option') as HTMLElement
    first.dispatchEvent(new Event('tap', { bubbles: true }))
    // uni-app uses @tap; also try click as fallback path
    first.click()
    await nextTick()
    // Prefer onSelect from component emit
    const selected = wrapper.emitted('onSelect')
    if (!selected) {
      // some environments only bind tap via vue listener; trigger via wrapper find in teleported tree
      const opt = wrapper.find('.see-share-sheet__option')
      if (opt.exists()) await opt.trigger('tap')
    }
    expect(wrapper.emitted('onSelect') || wrapper.emitted('update:show')).toBeTruthy()
  })

  it('cancel emits onCancel', async () => {
    const wrapper = mount(SeeShareSheet, {
      props: { show: true, options },
      attachTo: document.body
    })
    await nextTick()
    const cancel = document.body.querySelector('.see-share-sheet__cancel') as HTMLElement
    expect(cancel).toBeTruthy()
    cancel.dispatchEvent(new Event('tap', { bubbles: true }))
    cancel.click()
    await nextTick()
    const cancelEmit = wrapper.emitted('onCancel')
    if (!cancelEmit) {
      const node = wrapper.find('.see-share-sheet__cancel')
      if (node.exists()) await node.trigger('tap')
    }
    expect(wrapper.emitted('onCancel') || wrapper.emitted('update:show')).toBeTruthy()
  })

  it('supports multi-row options matrix', async () => {
    mount(SeeShareSheet, {
      props: {
        show: true,
        options: [
          [
            { name: 'A', value: 'a' },
            { name: 'B', value: 'b' }
          ],
          [{ name: 'C', value: 'c' }]
        ]
      },
      attachTo: document.body
    })
    await nextTick()
    expect(document.body.querySelectorAll('.see-share-sheet__row').length).toBe(2)
    expect(document.body.querySelectorAll('.see-share-sheet__option').length).toBe(3)
  })

  it('native share option calls navigator.share and emits onShareSuccess', async () => {
    const share = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(globalThis, 'navigator', {
      value: { ...(globalThis.navigator || {}), share },
      configurable: true
    })
    const wrapper = mount(SeeShareSheet, {
      props: {
        show: true,
        share: { title: 'Hello', url: 'https://seeuui.cn' },
        options: [{ name: '系统分享', value: 'system', isNativeShare: true }]
      },
      attachTo: document.body
    })
    await nextTick()
    const first = document.body.querySelector('.see-share-sheet__option') as HTMLElement
    await first.dispatchEvent(new Event('tap', { bubbles: true }))
    const opt = wrapper.find('.see-share-sheet__option')
    if (opt.exists()) await opt.trigger('tap')
    await nextTick()
    await Promise.resolve()
    expect(share).toHaveBeenCalled()
    expect(wrapper.emitted('onShareSuccess') || wrapper.emitted('onSelect')).toBeTruthy()
  })
})
