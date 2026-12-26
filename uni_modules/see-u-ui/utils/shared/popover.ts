import { getCurrentInstance, nextTick, ref, shallowRef, type CSSProperties, type Ref } from 'vue'
import type { PopoverPosition, Rect } from '../hooks/usePopoverPosition'
import { resolveElement } from './element'
import { createScopedSelectorQuery } from './selectorQuery'

export const SCREEN_PADDING = 16

/** 坐标单位为 px。组件和定位 Hook 共用同一套锚点，边界策略由调用方决定。 */
export function calculatePosition(position: PopoverPosition, trigger: Rect, width: number, height: number, offset: number, nativeFallback = false) {
  const above = trigger.top - height - offset
  const below = trigger.bottom + offset
  const before = trigger.left - width - offset
  const after = trigger.right + offset
  const centerX = trigger.left + trigger.width / 2 - width / 2
  const centerY = trigger.top + trigger.height / 2 - height / 2
  switch (position) {
    case 'top':
      return { top: above, left: centerX }
    case 'top-left':
      return { top: above, left: trigger.left }
    case 'top-right':
      return { top: above, left: trigger.right - width }
    case 'bottom':
      return { top: below, left: centerX }
    case 'bottom-left':
      return { top: below, left: trigger.left }
    case 'bottom-right':
      return { top: below, left: trigger.right - width }
    case 'left':
      return { top: centerY, left: before }
    case 'left-top':
      return { top: trigger.top, left: before }
    case 'left-bottom':
      return { top: trigger.bottom - height, left: before }
    case 'right':
      return { top: centerY, left: after }
    case 'right-top':
      return { top: trigger.top, left: after }
    case 'right-bottom':
      return { top: trigger.bottom - height, left: after }
    default:
      return nativeFallback ? { top: below, left: trigger.left } : { top: 0, left: 0 }
  }
}

/** 内容比视口更大时仍保留上、左边距。 */
function clamp(value: number, size: number, viewport: number) {
  return Math.max(SCREEN_PADDING, Math.min(value, viewport - size - SCREEN_PADDING))
}

/** 以触发器为锚点定位 Popover / Tooltip，H5 直接写 DOM，小程序由响应式样式更新。 */
export function useFloatingPosition(
  name: 'see-popover' | 'see-tooltip',
  props: { position: PopoverPosition; offset: number },
  visible: Ref<boolean>
) {
  const instance = getCurrentInstance()
  const triggerRef = shallowRef<unknown>(null)
  const popoverRef = shallowRef<unknown>(null)
  const computedPosition = ref(props.position)
  const positionStyle = shallowRef<CSSProperties>({})

  const locate = (anchor: Rect, width: number, height: number, screenWidth: number, screenHeight: number, nativeFallback = false) => {
    const offset = (props.offset / 750) * screenWidth
    const { top, left } = calculatePosition(props.position, anchor, width, height, offset, nativeFallback)
    computedPosition.value = props.position
    return { top: clamp(top, height, screenHeight) + 'px', left: clamp(left, width, screenWidth) + 'px' }
  }

  const updatePosition = () => {
    nextTick(() => {
      if (instance?.isUnmounted || !visible.value) return
      // #ifdef H5
      if (typeof window !== 'undefined') {
        const trigger = resolveElement(triggerRef.value)
        const popover = resolveElement(popoverRef.value)
        if (!trigger || !popover) return
        const anchor = trigger.getBoundingClientRect()
        const { width, height } = popover.getBoundingClientRect()
        Object.assign(popover.style, locate(anchor, width, height, window.innerWidth, window.innerHeight))
        return
      }
      // #endif
      // #ifndef H5
      createScopedSelectorQuery(instance)
        .select('.' + name)
        .boundingClientRect()
        .select('.' + name + '__content')
        .boundingClientRect()
        .exec((rects) => {
          if (instance?.isUnmounted || !visible.value || !rects?.[0]) return
          const { windowWidth, windowHeight } = uni.getSystemInfoSync()
          const width = rects[1]?.width || (name === 'see-popover' ? 300 : 200)
          const height = rects[1]?.height || (name === 'see-popover' ? 200 : 60)
          positionStyle.value = locate(rects[0], width, height, windowWidth, windowHeight, true)
        })
      // #endif
    })
  }

  return { triggerRef, popoverRef, computedPosition, positionStyle, updatePosition }
}
