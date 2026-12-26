import { describe, it, expect, vi, beforeEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { copy as clipboard } from '../../uni_modules/see-u-ui/components/see-copy'
import { useCopy } from '../../uni_modules/see-u-ui/utils/hooks/useCopy'
import { nextTick } from 'vue'
import SeeCopy from '../../uni_modules/see-u-ui/components/see-copy/see-copy.vue'

describe('SeeCopy 组件测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(globalThis as any).isSecureContext = true
    if (globalThis.navigator?.clipboard) {
      ;(globalThis.navigator.clipboard.writeText as any) = vi.fn().mockResolvedValue(undefined)
    }
  })

  describe('基本渲染', () => {
    it('应渲染根节点和默认 slot', () => {
      const wrapper = mount(SeeCopy, {
        props: { text: 'hello' },
        slots: { default: '<text class="inner">点击复制</text>' }
      })
      expect(wrapper.find('.see-copy').exists()).toBe(true)
      expect(wrapper.find('.inner').exists()).toBe(true)
    })
  })

  describe('点击复制', () => {
    it('点击应 emit onClick 与 onSuccess', async () => {
      const wrapper = mount(SeeCopy, {
        props: { text: 'hello' },
        slots: { default: 'click me' }
      })
      await wrapper.find('.see-copy').trigger('click')
      await flushPromises()
      expect(wrapper.emitted('onClick')).toBeTruthy()
      // onSuccess 在 promise 完成后触发
      expect(wrapper.emitted('onSuccess')).toBeTruthy()
    })

    it('isDisabled=true 时点击不应触发复制', async () => {
      const wrapper = mount(SeeCopy, {
        props: { text: 'hello', isDisabled: true },
        slots: { default: 'x' }
      })
      await wrapper.find('.see-copy').trigger('click')
      await flushPromises()
      expect(wrapper.emitted('onSuccess')).toBeFalsy()
    })

    it('text 为空时不应触发复制', async () => {
      const wrapper = mount(SeeCopy, {
        props: { text: '' },
        slots: { default: 'x' }
      })
      await wrapper.find('.see-copy').trigger('click')
      await flushPromises()
      expect(wrapper.emitted('onSuccess')).toBeFalsy()
    })
  })

  it('没有安全上下文时走回退路径，并保留成功事件和提示配置', async () => {
    const secure = window.isSecureContext
    Object.assign(window, { isSecureContext: false })
    const wrapper = mount(SeeCopy, { props: { text: 'x', toastMessage: 'done', toastDuration: 350 } })
    try {
      expect(await wrapper.vm.copy()).toBe(true)
      expect(navigator.clipboard.writeText).not.toHaveBeenCalled()
      expect(document.execCommand).toHaveBeenCalledWith('copy')
      expect(wrapper.emitted('onSuccess')).toEqual([['x']])
      expect(uni.showToast).toHaveBeenCalledWith({ title: 'done', icon: 'success', duration: 350 })
    } finally {
      wrapper.unmount()
      Object.assign(window, { isSecureContext: secure })
    }
  })

  it('三种入口在 Clipboard API 拒绝且回退抛错后都移除临时文本框', async () => {
    vi.mocked(navigator.clipboard.writeText).mockRejectedValue(new Error('denied'))
    const command = vi.spyOn(document, 'execCommand').mockImplementation(() => {
      throw new Error('not supported')
    })
    const wrapper = mount(SeeCopy, { props: { text: 'sensitive' } })
    const initial = document.querySelectorAll('textarea').length
    try {
      expect(await wrapper.vm.copy()).toBe(false)
      expect(wrapper.emitted('onError')).toHaveLength(1)
      expect(await clipboard.copy('x')).toBe(false)
      expect(await useCopy().copy('x')).toBe(false)
      expect(command).toHaveBeenCalledTimes(3)
      expect(document.querySelectorAll('textarea')).toHaveLength(initial)
    } finally {
      wrapper.unmount()
      command.mockRestore()
    }
  })

  it('复制期间高亮并拒绝重入，成功事件使用实际写入的文字', async () => {
    let finish!: () => void
    vi.mocked(navigator.clipboard.writeText).mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve
        })
    )
    const wrapper = mount(SeeCopy, { props: { text: 'original', isHighlight: true } })
    const pending = wrapper.vm.copy()
    await nextTick()
    expect(wrapper.classes()).toContain('see-copy--highlight')
    await wrapper.setProps({ text: 'new' })
    expect(await wrapper.vm.copy()).toBe(false)
    finish()
    expect(await pending).toBe(true)
    expect(navigator.clipboard.writeText).toHaveBeenCalledExactlyOnceWith('original')
    expect(wrapper.emitted('onClick')).toEqual([['original']])
    expect(wrapper.emitted('onSuccess')).toEqual([['original']])
    expect(wrapper.classes()).not.toContain('see-copy--highlight')
    wrapper.unmount()
  })

  describe('Expose 方法', () => {
    it('暴露 copy 方法', () => {
      const wrapper = mount(SeeCopy, { props: { text: 'x' } })
      const vm = wrapper.vm as any
      expect(typeof vm.copy).toBe('function')
    })
  })
})
