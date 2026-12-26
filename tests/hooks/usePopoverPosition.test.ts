import { describe, it, expect, vi } from 'vitest'
import { ref, shallowRef } from 'vue'
import { usePopoverPosition } from '../../uni_modules/see-u-ui/utils/hooks/usePopoverPosition'

describe('usePopoverPosition', () => {
  it('支持 $el 包装与原生节点，右边越界后按原有规则翻转到左边', () => {
    const trigger = document.createElement('div')
    const content = document.createElement('div')
    const left = window.innerWidth - 80
    const rect = { top: 100, left, bottom: 140, right: left + 40, height: 40, width: 40 } as DOMRect
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(rect)
    Object.defineProperties(content, { offsetWidth: { value: 100 }, offsetHeight: { value: 60 } })
    const triggerRef = shallowRef(trigger as HTMLElement)
    const popoverRef = shallowRef(content as HTMLElement)
    const api = usePopoverPosition({ triggerRef, popoverRef, position: 'right', offset: 0, arrowSize: 0 })
    for (const wrapped of [false, true]) {
      triggerRef.value = wrapped ? ({ $el: trigger } as unknown as HTMLElement) : trigger
      popoverRef.value = wrapped ? ({ $el: content } as unknown as HTMLElement) : content
      content.style.cssText = ''
      api.updatePosition()
      expect(api.computedPosition.value).toBe('left')
      expect([content.style.top, content.style.left]).toEqual(['90px', left - 100 + 'px'])
      expect(api.arrowStyle.value.top).toBe('30px')
    }
    popoverRef.value = { $el: null } as unknown as HTMLElement
    expect(() => api.updatePosition()).not.toThrow()
    expect(api.arrowStyle.value).toEqual({})
  })
  it('接收 string 形式的 position', () => {
    const triggerRef = ref(null as any)
    const popoverRef = ref(null as any)
    const api = usePopoverPosition({ triggerRef, popoverRef, position: 'top' })
    expect(api).toBeDefined()
  })

  it('接收 Ref<string> 形式的 position', () => {
    const triggerRef = ref(null as any)
    const popoverRef = ref(null as any)
    const pos = ref<'top' | 'bottom'>('bottom')
    const api = usePopoverPosition({ triggerRef, popoverRef, position: pos as any })
    expect(api).toBeDefined()
  })

  it('调用 updatePosition 在元素未挂载时不应抛错', async () => {
    const triggerRef = ref(null as any)
    const popoverRef = ref(null as any)
    const api = usePopoverPosition({ triggerRef, popoverRef, position: 'top' })
    if (api.updatePosition) {
      await expect(Promise.resolve(api.updatePosition())).resolves.not.toThrow()
    }
  })
})
