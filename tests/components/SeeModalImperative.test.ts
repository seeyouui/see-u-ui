import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { modal, SeeModal } from '@/uni_modules/see-u-ui/components/see-modal'
import { SeeToast, toast } from '@/uni_modules/see-u-ui/components/see-toast'
import { t } from '@/uni_modules/see-u-ui/locale'
import type { ModalResult } from '@/uni_modules/see-u-ui/components/see-modal/type'

// 演示页只引入所用的真实组件与 API，跳过导航栏原生调用。
vi.mock('@/uni_modules/see-u-ui', () => ({ modal, toast }))
vi.mock('@/uni_modules/see-u-ui/utils/hooks/useNavbarI18n', () => ({ useNavbarI18n: () => {} }))

function observe(promise: Promise<ModalResult>) {
  const results: ModalResult[] = []
  promise.then((result) => results.push(result))
  return results
}

function popup(index = 0) {
  return Array.from(document.querySelectorAll<HTMLElement>('.see-popup')).filter((el) => el.style.display !== 'none')[index]
}

function button(action: 'confirm' | 'cancel', index = 0) {
  return popup(index).querySelector<HTMLElement>('.see-modal__btn--' + action)!
}

function pressEscape() {
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
}

async function finishClosing() {
  await nextTick()
  await vi.advanceTimersByTimeAsync(300)
  expect(document.querySelector('.see-popup')).toBeNull()
  expect(document.querySelector('[data-v-app]')).toBeNull()
  expect(document.body.style.overflow).toBe('')
  expect(vi.getTimerCount()).toBe(0)
}

describe('H5 modal 命令式 API', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(async () => {
    const count = document.querySelectorAll('[data-v-app]').length
    for (let i = 0; i < count; i++) {
      pressEscape()
      await vi.runAllTimersAsync()
    }
    vi.useRealTimers()
    document.body.replaceChildren()
    document.body.removeAttribute('style')
  })

  it.each(['confirm', 'cancel'] as const)('confirm 点击 %s 后立即返回结果，动画结束再卸载', async (action) => {
    const results = observe(modal.confirm({ title: 'Title', content: 'Content', confirmText: 'OK', cancelText: 'Back' }))
    await nextTick()
    expect(button('confirm').textContent).toBe('OK')
    expect(button('cancel').textContent).toBe('Back')
    button(action).click()
    await nextTick()
    expect(results).toEqual([{ confirm: action === 'confirm', cancel: action === 'cancel' }])
    expect(document.querySelector('.see-modal')).not.toBeNull()
    await finishClosing()
  })

  it('alert 默认仅有确认按钮且遮罩不能关闭', async () => {
    const results = observe(modal.alert('Notice'))
    await nextTick()
    expect(button('cancel')).toBeNull()
    document.querySelector<HTMLElement>('.see-popup__overlay')!.click()
    await vi.advanceTimersByTimeAsync(300)
    expect(results).toEqual([])
    button('confirm').click()
    await finishClosing()
    expect(results).toEqual([{ confirm: true, cancel: false }])
  })

  it.each(['overlay', 'escape'])('%s 关闭没有按钮事件，也应返回取消并清理容器', async (source) => {
    const results = observe(modal.confirm({ isCloseOnClickOverlay: true }))
    await nextTick()
    if (source === 'overlay') document.querySelector<HTMLElement>('.see-popup__overlay')!.click()
    else pressEscape()
    await finishClosing()
    expect(results).toEqual([{ confirm: false, cancel: true }])
  })

  it('异步 beforeClose 可以阻止确认，允许后续取消', async () => {
    const beforeClose = vi.fn(async (action: 'confirm' | 'cancel') => action === 'cancel')
    const results = observe(modal.confirm({ beforeClose }))
    await nextTick()
    button('confirm').click()
    await vi.advanceTimersByTimeAsync(300)
    expect(results).toEqual([])
    expect(document.body.style.overflow).toBe('hidden')
    button('cancel').click()
    await vi.advanceTimersByTimeAsync(0)
    expect(beforeClose.mock.calls).toEqual([['confirm'], ['cancel']])
    expect(results).toEqual([{ confirm: false, cancel: true }])
    await finishClosing()
  })

  it('确认校验期间先关闭遮罩，迟到的确认不能替换取消结果', async () => {
    let allow!: (ok: boolean) => void
    const beforeClose = () =>
      new Promise<boolean>((resolve) => {
        allow = resolve
      })
    const results = observe(modal.confirm({ beforeClose, isCloseOnClickOverlay: true }))
    await nextTick()
    button('confirm').click()
    popup().querySelector<HTMLElement>('.see-popup__overlay')!.click()
    await nextTick()
    expect(results).toEqual([{ confirm: false, cancel: true }])
    allow(true)
    await finishClosing()
    expect(results).toEqual([{ confirm: false, cancel: true }])
  })

  it('重复点击不改写结果，同时打开的实例独立结束', async () => {
    const first = observe(modal.confirm('A'))
    const second = observe(modal.alert('B'))
    await nextTick()
    button('confirm').click()
    button('cancel').click()
    await vi.advanceTimersByTimeAsync(300)
    expect(first).toEqual([{ confirm: true, cancel: false }])
    expect(second).toEqual([])
    expect(document.querySelectorAll('.see-modal')).toHaveLength(1)
    expect(document.querySelector('.see-modal__content')?.textContent).toBe('B')
    button('confirm').click()
    await finishClosing()
    expect(second).toEqual([{ confirm: true, cancel: false }])
  })

  it('关闭最上层弹窗时仍锁定下层弹窗的背景', async () => {
    const first = modal.alert('A')
    const second = modal.alert('B')
    await nextTick()
    button('confirm', 1).click()
    await vi.advanceTimersByTimeAsync(300)
    expect(document.querySelector('.see-modal__content')?.textContent).toBe('A')
    expect(document.body.style.overflow).toBe('hidden')
    button('confirm').click()
    await finishClosing()
    await Promise.all([first, second])
  })

  it('Escape 只取消最上层，退出动画期间连按也不会关闭下层', async () => {
    const first = observe(modal.confirm('A'))
    const second = observe(modal.alert('B'))
    await nextTick()
    pressEscape()
    await vi.advanceTimersByTimeAsync(150)
    pressEscape()
    await vi.advanceTimersByTimeAsync(150)
    expect(second).toEqual([{ confirm: false, cancel: true }])
    expect(first).toEqual([])
    expect(document.querySelectorAll('.see-modal')).toHaveLength(1)
    expect(popup().textContent).toContain('A')
    expect(document.body.style.overflow).toBe('hidden')
    pressEscape()
    await finishClosing()
    expect(first).toEqual([{ confirm: false, cancel: true }])
  })

  describe('演示页', () => {
    let demo: VueWrapper
    const trigger = (name: string) => demo.get('button[title="' + t('modal.demo.' + name) + '"]').trigger('click')

    beforeEach(async () => {
      const { default: Demo } = await import('../../pages/seeModal/index.vue')
      demo = mount(Demo, {
        global: {
          components: { SeeModal, SeeToast },
          stubs: {
            SeeConfig: { template: '<div><slot /></div>' },
            SeeButton: { template: '<button />' },
            SeeInput: true
          }
        }
      })
    })

    afterEach(() => {
      if (demo?.exists()) demo.unmount()
      toast.hide()
    })

    it.each(['confirm', 'cancel'] as const)('命令式 %s 显示对应的真实 Toast', async (action) => {
      await trigger('confirmBtn')
      button(action).click()
      await vi.advanceTimersByTimeAsync(0)
      const type = action === 'confirm' ? 'success' : 'info'
      const key = action === 'confirm' ? 'modal.demo.confirmedText' : 'modal.demo.cancelledText'
      expect(demo.get('.see-toast--' + type + ' .see-toast__text').text()).toBe(t(key))
    })

    it('异步确认等待操作完成再关闭', async () => {
      await trigger('asyncBtn')
      const dialog = popup()
      button('confirm').click()
      await vi.advanceTimersByTimeAsync(1999)
      expect(dialog.style.display).not.toBe('none')
      expect(button('confirm').getAttribute('aria-busy')).toBe('true')
      await vi.advanceTimersByTimeAsync(301)
      expect(dialog.style.display).toBe('none')
      expect(demo.get('.see-toast--success .see-toast__text').text()).toBe(t('modal.demo.completed'))
    })

    it('异步确认可中途取消，重新打开时不再加载或误报成功', async () => {
      await trigger('asyncBtn')
      button('confirm').click()
      await nextTick()
      button('cancel').click()
      await vi.advanceTimersByTimeAsync(300)
      await trigger('asyncBtn')
      await vi.advanceTimersByTimeAsync(2000)
      expect(popup()).toBeDefined()
      expect(button('confirm').getAttribute('aria-busy')).toBe('false')
      expect(demo.find('.see-toast--success').exists()).toBe(false)
    })

    it('等待异步确认时卸载页面会释放计时器', async () => {
      await trigger('asyncBtn')
      button('confirm').click()
      await vi.advanceTimersByTimeAsync(350)
      expect(button('confirm').getAttribute('aria-busy')).toBe('true')
      demo.unmount()
      await nextTick()
      expect(vi.getTimerCount()).toBe(0)
      expect(document.querySelector('.see-popup')).toBeNull()
    })
  })
})
