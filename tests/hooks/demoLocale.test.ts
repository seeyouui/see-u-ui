import { createApp, h, nextTick } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import * as demo from '../../locale-demo/runtime'
import button from '../../locale-demo/messages/button'
import coupon from '../../locale-demo/messages/couponCell'
import { createI18n, useI18n } from '../../uni_modules/see-u-ui/locale'

const emptyRoot = { render: () => null }

describe('demo messages', () => {
  it('starts with navigation titles and leaves page copy out of the entry module', () => {
    expect(demo).not.toHaveProperty('default')
    const i18n = demo.createDemoI18n(createApp(emptyRoot))
    i18n.setLocale('zh-CN')
    expect(i18n.t('navbar.index')).not.toBe('navbar.index')
    expect(i18n.t('button.demo.type')).toBe('button.demo.type')
    expect(i18n.t('confirm')).toBe('确定')
  })

  it('shares page keys with children and keeps messages isolated across app instances', async () => {
    const Child = {
      setup() {
        const { t } = useI18n()
        return () => h('span', t('couponCell.demo.countText', { count: 3 }))
      }
    }
    const app = createApp({
      setup() {
        const { t } = demo.useDemoI18n('navbar.button', coupon, button)
        return () => h('main', [t('button.demo.type'), h(Child)])
      }
    })
    const i18n = demo.createDemoI18n(app)
    i18n.setLocale('zh-CN')
    app.use(i18n)
    const other = demo.createDemoI18n(createApp(emptyRoot))
    const root = document.createElement('div')
    const setTitle = vi.fn()
    vi.stubGlobal('uni', { ...uni, setNavigationBarTitle: setTitle })
    try {
      app.mount(root)
      expect(root.textContent).toBe('按钮类型有 3 张可用')
      expect(setTitle).toHaveBeenCalledWith({ title: 'Button 按钮' })
      i18n.setLocale('en')
      await nextTick()
      expect(root.textContent).toBe(button.en['button.demo.type'] + coupon.en['couponCell.demo.countText'].replace('{count}', '3'))
      expect(setTitle).toHaveBeenLastCalledWith({ title: 'Button' })
      i18n.setLocale('fr')
      await nextTick()
      expect(root.textContent).toBe('按钮类型有 3 张可用')
      expect(other.t('button.demo.type')).toBe('button.demo.type')
      expect(createI18n().t('couponCell.demo.countText')).toBe('couponCell.demo.countText')
    } finally {
      app.unmount()
      vi.unstubAllGlobals()
    }
  })
})
