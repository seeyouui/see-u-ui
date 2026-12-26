import { readFileSync } from 'node:fs'
import { effectScope, nextTick, ref } from 'vue'
import { onHide, onReady, onShow } from '@dcloudio/uni-app'
import { describe, expect, it, vi } from 'vitest'

describe('demo tab bar localization', () => {
  it('only installs the tab bar hook on native tab pages', () => {
    expect(readFileSync('App.vue', 'utf8')).not.toContain('uni.setTabBarItem')
    const pages = JSON.parse(readFileSync('pages.json', 'utf8').replace(/^\s*\/\/.*$/gm, ''))
    for (const { pagePath } of pages.tabBar.list) {
      expect(readFileSync(`${pagePath}.vue`, 'utf8')).toContain('useDemoTabBar(')
    }
  })

  it('updates both titles after readiness and on returning to a tab, never while hidden', async () => {
    const setTabBarItem = vi.fn()
    const locale = ref('zh-CN')
    const scope = effectScope()
    vi.stubGlobal('uni', { ...uni, setTabBarItem })
    try {
      const { useDemoTabBar } = await import('../../pages/useDemoTabBar')
      scope.run(() => useDemoTabBar(locale, (key) => locale.value + '/' + key))
      const show = vi.mocked(onShow).mock.calls.at(-1)![0] as () => void
      const ready = vi.mocked(onReady).mock.calls.at(-1)![0] as () => void
      const hide = vi.mocked(onHide).mock.calls.at(-1)![0] as () => void
      show()
      await nextTick()
      expect(setTabBarItem).not.toHaveBeenCalled()
      ready()
      await nextTick()
      expect(setTabBarItem).toHaveBeenCalledTimes(2)
      expect(setTabBarItem).toHaveBeenCalledWith({ index: 0, text: 'zh-CN/tabbar.components' })
      locale.value = 'en'
      await nextTick()
      expect(setTabBarItem).toHaveBeenCalledTimes(4)
      expect(setTabBarItem).toHaveBeenLastCalledWith({ index: 1, text: 'en/tabbar.config' })
      hide()
      locale.value = 'zh-CN'
      await nextTick()
      expect(setTabBarItem).toHaveBeenCalledTimes(4)
      show()
      await nextTick()
      expect(setTabBarItem).toHaveBeenCalledTimes(6)
      expect(setTabBarItem).toHaveBeenLastCalledWith({ index: 1, text: 'zh-CN/tabbar.config' })
    } finally {
      scope.stop()
      vi.unstubAllGlobals()
    }
  })
})
