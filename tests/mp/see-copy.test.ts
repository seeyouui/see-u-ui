import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { SeeCopy, copy as clipboard } from '../../uni_modules/see-u-ui/components/see-copy'
import { useCopy } from '../../uni_modules/see-u-ui/utils/hooks/useCopy'

describe('SeeCopy (MP-WEIXIN)', () => {
  it.each([true, false])('组件、命令式 API 和 Hook 复用原生剪贴板，结果为 %s', async (ok) => {
    vi.clearAllMocks()
    const native = vi.fn(({ success, fail }: { data: string; showToast?: boolean; success: () => void; fail: () => void }) =>
      ok ? success() : fail()
    )
    const original = uni.setClipboardData
    Object.assign(uni, { setClipboardData: native })
    const wrapper = mount(SeeCopy, { props: { text: 'a', isShowToast: false } })
    const hook = useCopy({ showToast: false })
    try {
      expect(await wrapper.vm.copy()).toBe(ok)
      expect(wrapper.emitted(ok ? 'onSuccess' : 'onError')).toHaveLength(1)
      expect(await clipboard.copy('b', { showToast: false })).toBe(ok)
      expect(await hook.copy('c')).toBe(ok)
      expect(hook.lastResult.value).toBe(ok)
      expect(hook.isCopying.value).toBe(false)
      expect(native.mock.calls.map(([options]) => options.data)).toEqual(['a', 'b', 'c'])
      expect(native.mock.calls.map(([options]) => options.showToast)).toEqual([false, false, false])
      expect(uni.showToast).not.toHaveBeenCalled()
      expect(navigator.clipboard.writeText).not.toHaveBeenCalled()
    } finally {
      wrapper.unmount()
      uni.setClipboardData = original
    }
  })
})
