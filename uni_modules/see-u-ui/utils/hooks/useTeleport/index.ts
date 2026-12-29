import { computed, type MaybeRef } from 'vue'

export interface UseTeleportOptions {
  /** 是否启用传送，默认 true */
  isEnabled?: MaybeRef<boolean>
  /** 传送目标选择器，默认 'body' */
  to?: string
}

/**
 * 跨层级传送 Hook
 * @description 屏蔽 H5 Teleport 和小程序 fixed 定位的平台差异
 * @param options 配置选项
 * @returns 返回传送相关的响应式状态
 */
export function useTeleport(options: UseTeleportOptions = {}) {
  const { isEnabled = true, to = 'body' } = options

  // 非 H5 平台编译时会移除下面的赋值。
  let isSupported = false
  // #ifdef H5
  isSupported = true
  // #endif

  const isTeleported = computed(() => isSupported && (typeof isEnabled === 'boolean' ? isEnabled : isEnabled.value))
  const targetSelector = computed(() => (isTeleported.value ? to : ''))

  return {
    isTeleported,
    targetSelector,
    isSupported
  }
}
