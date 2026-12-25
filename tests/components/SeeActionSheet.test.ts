import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeActionSheet from '../../uni_modules/see-u-ui/components/see-action-sheet/see-action-sheet.vue'
import type { ActionSheetAction } from '../../uni_modules/see-u-ui/components/see-action-sheet/type'

describe('SeeActionSheet 组件测试', () => {
  const actions: ActionSheetAction[] = [
    { name: '拍照', description: '使用相机' },
    { name: '从相册选择' },
    { name: '禁用项', isDisabled: true },
    { name: '加载中', loading: true }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    document.body.innerHTML = ''
    document.body.removeAttribute('style')
  })

  describe('基本渲染', () => {
    it('show=false 时不渲染', () => {
      const wrapper = mount(SeeActionSheet, { props: { show: false, actions } })
      expect(wrapper.find('.see-action-sheet').exists()).toBe(false)
    })

    it('show=true 时渲染所有 action 项', async () => {
      document.body.innerHTML = ''
      mount(SeeActionSheet, { props: { show: true, actions }, attachTo: document.body })
      await nextTick()
      const html = document.body.innerHTML
      expect(html).toContain('拍照')
      expect(html).toContain('从相册选择')
      expect(html).toContain('禁用项')
      expect(html).toContain('加载中')
    })

    it('应渲染 description 副标题', async () => {
      document.body.innerHTML = ''
      mount(SeeActionSheet, { props: { show: true, actions }, attachTo: document.body })
      await nextTick()
      expect(document.body.innerHTML).toContain('使用相机')
    })

    it('title prop 应被渲染', async () => {
      document.body.innerHTML = ''
      mount(SeeActionSheet, {
        props: { show: true, title: '请选择操作', actions },
        attachTo: document.body
      })
      await nextTick()
      expect(document.body.innerHTML).toContain('请选择操作')
    })
  })

  describe('选项点击', () => {
    it('点击启用项应 emit onSelect', async () => {
      document.body.innerHTML = ''
      const wrapper = mount(SeeActionSheet, {
        props: { show: true, actions },
        attachTo: document.body
      })
      await nextTick()
      const items = document.body.querySelectorAll('.see-action-sheet__item')
      if (items.length > 0) {
        ;(items[0] as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true }))
        await nextTick()
        expect(wrapper.emitted('onSelect')).toBeTruthy()
      }
    })

    it('点击 disabled 项不应 emit onSelect', async () => {
      document.body.innerHTML = ''
      const wrapper = mount(SeeActionSheet, {
        props: { show: true, actions },
        attachTo: document.body
      })
      await nextTick()
      const items = document.body.querySelectorAll('.see-action-sheet__item')
      if (items.length >= 3) {
        ;(items[2] as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true }))
        const emitted = wrapper.emitted('onSelect')
        expect(!emitted || !emitted.some((e: any) => e[0]?.isDisabled === true)).toBe(true)
      }
    })

    it('点击 loading 项不应 emit onSelect', async () => {
      document.body.innerHTML = ''
      const wrapper = mount(SeeActionSheet, {
        props: { show: true, actions },
        attachTo: document.body
      })
      await nextTick()
      const items = document.body.querySelectorAll('.see-action-sheet__item')
      if (items.length >= 4) {
        ;(items[3] as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true }))
        const emitted = wrapper.emitted('onSelect')
        expect(!emitted || !emitted.some((e: any) => e[0]?.loading === true)).toBe(true)
      }
    })
  })

  describe('取消按钮', () => {
    it('isShowCancelBtn=true 时显示取消按钮，点击 emit onCancel', async () => {
      document.body.innerHTML = ''
      const wrapper = mount(SeeActionSheet, {
        props: { show: true, actions, isShowCancelBtn: true },
        attachTo: document.body
      })
      await nextTick()
      const cancel = document.body.querySelector('.see-action-sheet__cancel') as HTMLElement | null
      if (cancel) {
        cancel.dispatchEvent(new MouseEvent('click', { bubbles: true }))
        expect(wrapper.emitted('onCancel') || wrapper.emitted('update:show')).toBeTruthy()
      }
    })
  })
})

describe('SeeActionSheet keyboard, a11y and edge cases', () => {
  const list: ActionSheetAction[] = [{ name: 'A' }, { name: 'B', isDisabled: true }, { name: 'C', loading: true }, { name: 'D' }]
  const open = async (props: Record<string, unknown>) => {
    document.body.innerHTML = ''
    const w = mount(SeeActionSheet, { props: { show: true, ...props }, attachTo: document.body })
    await nextTick()
    await nextTick()
    return w
  }
  const items = () => Array.from(document.body.querySelectorAll('.see-action-sheet__item')) as HTMLElement[]
  const fire = async (el: HTMLElement, key: string, repeat = false) => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key, repeat, bubbles: true, cancelable: true }))
    await nextTick()
  }

  it('gives action items and the cancel button button semantics', async () => {
    const w = await open({ actions: list })
    expect(items().map((i) => i.getAttribute('role'))).toEqual(['button', 'button', 'button', 'button'])
    expect(items().map((i) => i.getAttribute('aria-disabled'))).toEqual(['false', 'true', 'true', 'false'])
    expect(items().map((i) => i.getAttribute('tabindex'))).toEqual(['0', '-1', '-1', '0'])
    expect(items()[2].getAttribute('aria-busy')).toBe('true')
    const cancel = document.body.querySelector('.see-action-sheet__cancel') as HTMLElement
    expect(cancel.getAttribute('role')).toBe('button')
    expect(cancel.getAttribute('tabindex')).toBe('0')
    w.unmount()
  })

  it('selects an enabled item with Enter or Space and ignores repeated keydown', async () => {
    const w = await open({ actions: list })
    await fire(items()[3], ' ', true)
    expect(w.emitted('onSelect')).toBeUndefined()
    await fire(items()[3], 'Enter')
    expect(w.emitted('onSelect')?.[0]?.[1]).toBe(3)
    expect(w.emitted('update:show')?.some((e) => e[0] === false)).toBe(true)
    w.unmount()
  })

  it('ignores keyboard activation of disabled and loading items', async () => {
    const w = await open({ actions: list })
    await fire(items()[1], 'Enter')
    await fire(items()[2], ' ')
    expect(w.emitted('onSelect')).toBeUndefined()
    w.unmount()
  })

  it('cancels with Enter or Space on the cancel button', async () => {
    const w = await open({ actions: list })
    const cancel = document.body.querySelector('.see-action-sheet__cancel') as HTMLElement
    await fire(cancel, ' ')
    expect(w.emitted('onCancel')).toBeTruthy()
    expect(w.emitted('update:show')?.some((e) => e[0] === false)).toBe(true)
    w.unmount()
  })

  it('closes on Escape through the popup', async () => {
    const w = await open({ actions: list })
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(w.emitted('onClose')).toBeTruthy()
    w.unmount()
  })

  it('renders no items when actions is not an array', async () => {
    for (const bad of [null, 'abc', { a: 1 }]) {
      const w = await open({ actions: bad })
      expect(items()).toHaveLength(0)
      w.unmount()
    }
  })

  it('hides null and non-object entries while keeping later indexes', async () => {
    const w = await open({ actions: [null, { name: 'ok' }, 'str'] })
    expect(items()).toHaveLength(1)
    expect(items()[0].textContent).toContain('ok')
    items()[0].click()
    await nextTick()
    expect(w.emitted('onSelect')?.[0]?.[1]).toBe(1)
    w.unmount()
  })
})
