import { onBeforeUnmount, ref } from 'vue'
import { cancelRaf, raf, type RafHandle } from './raf'

type Point = { x: number; y: number }
type TouchLike = { clientX?: number; pageX?: number; clientY?: number; pageY?: number }

const listTouches = (list: TouchList | TouchLike[] | undefined | null): TouchLike[] => {
  if (!list) return []
  if (Array.isArray(list)) return list
  const out: TouchLike[] = []
  for (let i = 0; i < list.length; i++) out.push(list.item(i) as TouchLike)
  return out
}

export function touchPoint(event: TouchEvent): Point | undefined {
  const touches = listTouches(event.touches)
  if (!touches.length) return
  const touch = touches[0]
  return {
    x: touch.clientX ?? touch.pageX ?? 0,
    y: touch.clientY ?? touch.pageY ?? 0
  }
}

export const getWindowSize = () => {
  try {
    const sys = typeof uni !== 'undefined' && uni.getSystemInfoSync ? uni.getSystemInfoSync() : null
    if (sys) {
      return {
        width: sys.windowWidth || sys.screenWidth || 375,
        height: sys.windowHeight || sys.screenHeight || 667
      }
    }
  } catch {
    // ignore
  }
  // #ifdef H5
  if (typeof window !== 'undefined') {
    return { width: window.innerWidth || 375, height: window.innerHeight || 667 }
  }
  // #endif
  return { width: 375, height: 667 }
}

/** 每个实例独立跟踪手势和待提交的一帧。组件自行处理边界、吸附和受控位置。 */
export function useDragGesture(props: { readonly isDisabled?: boolean }, onClick: () => void, commit: (offset: Point) => void) {
  const dragging = ref(false)
  let moved = false
  let isUnmounted = false
  let startX = 0
  let startY = 0
  let originX = 0
  let originY = 0
  let frame: RafHandle = 0
  let pending: Point | null = null

  function begin(point: Point, x: number, y: number) {
    startX = point.x
    startY = point.y
    originX = x
    originY = y
    dragging.value = true
    moved = false
  }

  function delta(event: TouchEvent): Point | undefined {
    const point = touchPoint(event)
    if (!point) return
    point.x -= startX
    point.y -= startY
    if (Math.abs(point.x) > 3 || Math.abs(point.y) > 3) moved = true
    return point
  }

  function position(point: Point, axis: 'both' | 'x' | 'y' | 'lock') {
    point.x = axis === 'both' || axis === 'x' ? originX + point.x : originX
    point.y = axis === 'both' || axis === 'y' ? originY + point.y : originY
    return point
  }

  function handleClick() {
    if (isUnmounted || props.isDisabled) return
    // 只消费拖拽结束后的尾随 tap。
    if (moved) {
      moved = false
      return
    }
    onClick()
  }

  function handleKeydown(event: KeyboardEvent) {
    // #ifdef H5
    if (isUnmounted || props.isDisabled) return
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
      event.preventDefault?.()
      moved = false
      onClick()
    }
    // #endif
  }

  function cancelFrame() {
    if (frame) {
      cancelRaf(frame)
      frame = 0
    }
  }

  function flush() {
    frame = 0
    const next = pending
    pending = null
    if (!isUnmounted && next) commit(next)
  }

  function schedule(next: Point) {
    pending = next
    if (!frame) frame = raf(flush)
  }

  // 松手时同步提交最后的位置，再由组件完成吸附与事件派发。
  function finish() {
    if (isUnmounted || !dragging.value) return false
    cancelFrame()
    flush()
    dragging.value = false
    return true
  }

  function cancel() {
    cancelFrame()
    pending = null
    dragging.value = false
    moved = false
  }

  onBeforeUnmount(() => {
    isUnmounted = true
    dragging.value = false
    cancelFrame()
    pending = null
  })

  return {
    dragging,
    handleClick,
    handleKeydown,
    begin,
    delta,
    position,
    schedule,
    finish,
    cancel,
    get isUnmounted() {
      return isUnmounted
    }
  }
}
