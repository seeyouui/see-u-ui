/** 平台只负责写入。并发保护、事件和成功提示由各入口处理。 */
export async function writeClipboard(text: string): Promise<boolean> {
  // #ifdef H5
  if (typeof document !== 'undefined') {
    try {
      if (window.isSecureContext && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        return true
      }
    } catch {
      // API 不可用或写入被拒绝时，尝试浏览器的文本选择复制。
    }

    const field = document.createElement('textarea')
    try {
      field.value = text
      field.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0'
      document.body.appendChild(field)
      field.select()
      return document.execCommand('copy')
    } catch {
      return false
    } finally {
      field.remove()
    }
  }
  // #endif

  // #ifndef H5
  if (typeof uni !== 'undefined') {
    return new Promise<boolean>((resolve) => {
      uni.setClipboardData({
        data: text,
        showToast: false,
        success: () => resolve(true),
        fail: () => resolve(false)
      })
    })
  }
  // #endif
  return false
}
