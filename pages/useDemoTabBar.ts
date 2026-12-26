import { onHide, onReady, onShow } from '@dcloudio/uni-app'
import { ref, watch, type Ref } from 'vue'

// App launch runs before the first page is ready. Only visible tab pages may update native labels.
export function useDemoTabBar(locale: Ref<string>, t: (key: string) => string) {
  const ready = ref(false)
  const shown = ref(false)
  onReady(() => {
    ready.value = true
  })
  onShow(() => {
    shown.value = true
  })
  onHide(() => {
    shown.value = false
  })
  watch(
    [ready, shown, locale],
    () => {
      if (!ready.value || !shown.value) return
      uni.setTabBarItem({ index: 0, text: t('tabbar.components') })
      uni.setTabBarItem({ index: 1, text: t('tabbar.config') })
    },
    { flush: 'post' }
  )
}
