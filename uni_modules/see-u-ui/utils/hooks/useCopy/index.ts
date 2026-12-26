import { ref } from 'vue'
import { writeClipboard } from '../../shared/clipboard'
import { t } from '../../../locale'

export interface UseCopyOptions {
  /** 复制成功后是否显示 Toast，默认 true */
  showToast?: boolean
  /** 成功提示文字，默认 '复制成功' */
  toastMessage?: string
  /** Toast 显示时长(ms)，默认 1500 */
  toastDuration?: number
}

/**
 * 跨平台剪贴板操作 Hook
 * @description 封装 H5 Clipboard API + execCommand 回退，以及小程序/App uni.setClipboardData
 * @param options 配置选项
 * @returns 返回复制方法和状态
 */
export function useCopy(options: UseCopyOptions = {}) {
  const { showToast = true, toastMessage = t('text.copySuccess'), toastDuration = 1500 } = options

  /** 是否正在复制 */
  const isCopying = ref(false)
  /** 最后一次复制结果 */
  const lastResult = ref<boolean | null>(null)

  /**
   * 复制文本到剪贴板
   * @param text 要复制的文本
   * @returns 是否复制成功
   */
  const copy = async (text: string): Promise<boolean> => {
    if (isCopying.value) return false
    if (!text) return false

    isCopying.value = true

    try {
      const success = await writeClipboard(text)
      lastResult.value = success

      // 显示成功提示
      if (success && showToast) {
        uni.showToast({
          title: toastMessage,
          icon: 'success',
          duration: toastDuration
        })
      }

      return success
    } catch {
      lastResult.value = false
      return false
    } finally {
      isCopying.value = false
    }
  }

  return {
    copy,
    isCopying,
    lastResult
  }
}
