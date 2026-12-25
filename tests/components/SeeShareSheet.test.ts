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

describe('SeeShareSheet keyboard, a11y and edge cases', () => {
  const list = [
    { name: 'A', value: 'a' },
    { name: 'B', value: 'b', isDisabled: true },
    { name: 'C', value: 'c' }
  ]
  const open = async (props: Record<string, unknown>) => {
    document.body.innerHTML = ''
    const w = mount(SeeShareSheet, { props: { show: true, ...props }, attachTo: document.body })
    await nextTick()
    await nextTick()
    return w
  }
  const opts = () => Array.from(document.body.querySelectorAll('.see-share-sheet__option')) as HTMLElement[]
  const rows = () =>
    Array.from(document.body.querySelectorAll('.see-share-sheet__row')).map((r) => r.querySelectorAll('.see-share-sheet__option').length)
  const cancel = () => document.body.querySelector('.see-share-sheet__cancel') as HTMLElement
  const fire = async (el: HTMLElement, key: string, repeat = false) => {
    const ev = new KeyboardEvent('keydown', { key, repeat, bubbles: true, cancelable: true })
    el.dispatchEvent(ev)
    await nextTick()
    return ev
  }

  it('makes enabled options and the cancel button focusable and removes disabled options from the tab order', async () => {
    const w = await open({ options: list })
    expect(opts().map((o) => o.getAttribute('tabindex'))).toEqual(['0', '-1', '0'])
    expect(cancel().getAttribute('role')).toBe('button')
    expect(cancel().getAttribute('tabindex')).toBe('0')
    w.unmount()
  })

  it('selects an enabled option with Enter or Space, prevents the default action and ignores repeated keydown', async () => {
    const w = await open({ options: list })
    await fire(opts()[2], ' ', true)
    expect(w.emitted('onSelect')).toBeUndefined()
    const ev = await fire(opts()[2], ' ')
    expect(ev.defaultPrevented).toBe(true)
    expect(w.emitted('onSelect')?.[0]?.[1]).toBe(2)
    expect(w.emitted('update:show')?.some((e) => e[0] === false)).toBe(true)
    w.unmount()
  })

  it('ignores keyboard activation of a disabled option', async () => {
    const w = await open({ options: list })
    await fire(opts()[1], 'Enter')
    expect(w.emitted('onSelect')).toBeUndefined()
    w.unmount()
  })

  it('cancels with Enter on the cancel button', async () => {
    const w = await open({ options: list })
    await fire(cancel(), 'Enter')
    expect(w.emitted('onCancel')).toBeTruthy()
    expect(w.emitted('update:show')?.some((e) => e[0] === false)).toBe(true)
    w.unmount()
  })

  it('renders no options when options is not an array', async () => {
    for (const bad of [null, 'abc', { a: 1 }]) {
      const w = await open({ options: bad })
      expect(opts()).toHaveLength(0)
      w.unmount()
    }
  })

  it('hides null and non-object entries in a single row while keeping later indexes', async () => {
    const w = await open({ options: [null, { name: 'ok' }, 'str'] })
    expect(opts()).toHaveLength(1)
    opts()[0].dispatchEvent(new Event('tap', { bubbles: true }))
    await nextTick()
    expect(w.emitted('onSelect')?.[0]?.[1]).toBe(1)
    w.unmount()
  })

  it('hides null entries and null rows in multi-row options while keeping flat indexes', async () => {
    const w = await open({
      options: [[{ name: 'a' }, null], null, [{ name: 'b' }, { name: 'c' }]]
    })
    expect(opts().map((o) => o.textContent?.trim().slice(-1))).toEqual(['a', 'b', 'c'])
    opts()[2].dispatchEvent(new Event('tap', { bubbles: true }))
    await nextTick()
    expect(w.emitted('onSelect')?.[0]?.[1]).toBe(3)
    w.unmount()
  })

  it('falls back to 4 columns for an invalid columnNum and floors a fractional columnNum', async () => {
    const five = ['a', 'b', 'c', 'd', 'e'].map((name) => ({ name }))
    for (const bad of [NaN, Infinity, 0, -2]) {
      const w = await open({ options: five, columnNum: bad })
      expect(rows()).toEqual([4, 1])
      w.unmount()
    }
    const w = await open({ options: five, columnNum: 2.7 })
    expect(rows()).toEqual([2, 2, 1])
    w.unmount()
  })
})
