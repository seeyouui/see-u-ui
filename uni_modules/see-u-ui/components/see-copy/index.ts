import SeeCopy from './see-copy.vue'
import type { CopyOptions } from './type'
import { t } from '../../locale'
import { writeClipboard } from '../../utils/shared/clipboard'

export { SeeCopy }
export default SeeCopy

/**
 * SeeCopy 命令式 API
 * @description 提供 seeCopy.copy() 命令式调用方法
 */
export const copy = {
  /**
   * 复制文本到剪贴板
   * @param text 要复制的文本
   * @param options 选项
   * @returns 是否复制成功
   */
  async copy(text: string, options: CopyOptions = {}): Promise<boolean> {
    const { showToast = true, toastMessage = t('copy.success') } = options

    try {
      const success = await writeClipboard(text)
      if (success && showToast) {
        uni.showToast({
          title: toastMessage,
          icon: 'success',
          duration: 1500
        })
      }

      return success
    } catch {
      return false
    }
  }
}
