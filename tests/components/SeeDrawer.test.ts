import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, defineComponent, h } from 'vue'
import SeeDrawer from '../../uni_modules/see-u-ui/components/see-drawer/see-drawer.vue'

/** Inline stub so Teleport does not hide slot content from the wrapper tree */
const PopupStub = defineComponent({
  name: 'SeePopup',
  props: {
    show: { type: Boolean, default: false },
    position: { type: String, default: 'bottom' },
    zIndex: { type: Number, default: 1000 },
    duration: { type: Number, default: 300 },
    isOverlay: { type: Boolean, default: true },
    isCloseOnClickOverlay: { type: Boolean, default: true },
    isLockScroll: { type: Boolean, default: true },
    isSafeArea: { type: Boolean, default: true },
    isRound: { type: Boolean, default: true },
    isShowHeader: { type: Boolean, default: false },
    isShowCloseBtn: { type: Boolean, default: false },
    beforeClose: { type: Function, default: null },
    title: { type: String, default: '' }
  },
  emits: ['update:show', 'onOpen', 'onOpened', 'onClose', 'onClosed', 'onClickOverlay'],
  setup(_, { slots }) {
    return () => h('div', { class: 'stub-popup' }, slots.default ? slots.default() : [])
  }
})

function mountDrawer(
  props: Record<string, unknown> = {},
  slots: { default?: () => string; footer?: () => string; header?: () => string; close?: () => string } = {}
) {
  return mount(SeeDrawer, {
    props: { show: true, ...props } as any,
    slots,
    global: { stubs: { SeePopup: PopupStub } }
  })
}

describe('SeeDrawer', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('renders left drawer with title when shown', async () => {
    const wrapper = mountDrawer({ title: '菜单' }, { default: () => '内容' })
    await nextTick()
    expect(wrapper.find('.see-drawer').classes()).toContain('see-drawer--left')
    expect(wrapper.find('.see-drawer').attributes('role')).toBe('dialog')
    expect(wrapper.find('.see-drawer').attributes('aria-modal')).toBe('true')
    expect(wrapper.find('.see-drawer__title').text()).toContain('菜单')
    expect(wrapper.text()).toContain('内容')
  })

  it('supports right placement and custom size', async () => {
    const wrapper = mountDrawer({ placement: 'right', size: '60%', title: '详情' })
    await nextTick()
    expect(wrapper.find('.see-drawer').classes()).toContain('see-drawer--right')
    expect((wrapper.find('.see-drawer').element as HTMLElement).style.width).toBe('60%')
  })

  it('normalizes numeric size to px', async () => {
    const wrapper = mountDrawer({ size: 480, title: '筛选' })
    await nextTick()
    expect((wrapper.find('.see-drawer').element as HTMLElement).style.width).toBe('480px')
  })

  it('emits update:show and onClickClose when close clicked', async () => {
    const wrapper = mountDrawer({ title: '菜单' })
    await nextTick()
    await wrapper.find('.see-drawer__close').trigger('tap')
    expect(wrapper.emitted('update:show')?.[0]).toEqual([false])
    expect(wrapper.emitted('onClickClose')).toBeTruthy()
  })

  it('hides close button when isShowCloseBtn=false', async () => {
    const wrapper = mountDrawer({ title: '菜单', isShowCloseBtn: false })
    await nextTick()
    expect(wrapper.find('.see-drawer__close').exists()).toBe(false)
  })

  it('renders footer slot and has-footer class', async () => {
    const wrapper = mountDrawer({ title: '筛选' }, { default: () => 'body', footer: () => 'footer' })
    await nextTick()
    expect(wrapper.find('.see-drawer').classes()).toContain('see-drawer--has-footer')
    expect(wrapper.find('.see-drawer__footer').exists()).toBe(true)
    expect(wrapper.text()).toContain('footer')
  })

  it('exposes open and close', async () => {
    const wrapper = mountDrawer({ show: false })
    const vm = wrapper.vm as unknown as { open: () => void; close: () => void }
    expect(typeof vm.open).toBe('function')
    expect(typeof vm.close).toBe('function')
    vm.open()
    await nextTick()
    expect(wrapper.emitted('update:show')?.[0]).toEqual([true])
  })

  it('close() emits false when shown', async () => {
    const wrapper = mountDrawer({ title: '菜单' })
    await nextTick()
    const vm = wrapper.vm as unknown as { close: () => void }
    vm.close()
    await nextTick()
    expect(wrapper.emitted('update:show')?.[0]).toEqual([false])
  })

  it('floating close shows when no header', async () => {
    const wrapper = mountDrawer({ isShowCloseBtn: true }, { default: () => 'x' })
    await nextTick()
    expect(wrapper.find('.see-drawer__close--floating').exists()).toBe(true)
  })
})
