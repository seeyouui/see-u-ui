<template>
  <view
    class="see-drag"
    :class="rootClass"
    :style="rootStyle"
    role="button"
    :aria-label="ariaLabel"
    :aria-disabled="isDisabled ? 'true' : 'false'"
    :tabindex="isDisabled ? -1 : 0"
    @tap="handleClick"
    @keydown="handleKeydown"
    @touchstart="onTouchStart"
    @touchmove.stop.prevent="onTouchMove"
    @touchend="onTouchEnd"
    @touchcancel="onTouchEnd"
  >
    <slot />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeDrag 拖拽
 * @description 通用拖拽容器：轴向限制、边界、松手吸边与受控 offset
 * @tutorial https://www.seeuui.cn/components/drag/
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { raf, cancelRaf, type RafHandle } from '../../utils/shared/raf'
import type { DragBoundary, DragOffset, SeeDragEmits, SeeDragProps } from './type'

defineOptions({ name: 'SeeDrag' })

const props = withDefaults(defineProps<SeeDragProps>(), {
  direction: 'both',
  isAttract: false,
  boundary: () => ({ top: 0, left: 0, right: 0, bottom: 0 }),
  left: 24,
  top: 120,
  zIndex: 90,
  isDisabled: false,
  ariaLabel: '可拖拽区域'
})

const emit = defineEmits<SeeDragEmits>()

type TouchLike = { clientX?: number; pageX?: number; clientY?: number; pageY?: number }

const getPoint = (touch: TouchLike) => ({
  x: touch.clientX ?? touch.pageX ?? 0,
  y: touch.clientY ?? touch.pageY ?? 0
})

const listTouches = (list: TouchList | TouchLike[] | undefined | null): TouchLike[] => {
  if (!list) return []
  if (Array.isArray(list)) return list
  const out: TouchLike[] = []
  for (let i = 0; i < list.length; i++) out.push(list.item(i) as TouchLike)
  return out
}

const getWindowSize = () => {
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

const size = computed(() => ({
  width: props.width ?? 48,
  height: props.height ?? 48
}))

const boundaryPad = computed<Required<DragBoundary>>(() => ({
  top: props.boundary?.top ?? 0,
  left: props.boundary?.left ?? 0,
  right: props.boundary?.right ?? 0,
  bottom: props.boundary?.bottom ?? 0
}))

const resolveInitial = (): DragOffset => ({
  x: props.left,
  y: props.top
})

const innerOffset = ref<DragOffset>(props.offset ? { ...props.offset } : resolveInitial())
const dragging = ref(false)
const moved = ref(false)

let startX = 0
let startY = 0
let originX = 0
let originY = 0
/** Coalesce drag move writes to one frame (fewer re-renders / setData). */
let moveRaf: RafHandle = 0
let pendingOffset: DragOffset | null = null
/** 卸载标记：防止卸载后 rAF 回调继续写状态/emit */
let isUnmounted = false

watch(
  () => props.offset,
  (val) => {
    if (!val || dragging.value) return
    if (val.x === innerOffset.value.x && val.y === innerOffset.value.y) return
    innerOffset.value = { x: val.x, y: val.y }
  },
  { deep: true }
)

watch(
  () => [props.left, props.top] as const,
  () => {
    if (props.offset || dragging.value) return
    innerOffset.value = resolveInitial()
  }
)

const canDrag = computed(() => !props.isDisabled && props.direction !== 'lock')

const rootClass = computed(() => [
  canDrag.value ? 'see-drag--draggable' : '',
  dragging.value ? 'see-drag--dragging' : '',
  props.isDisabled ? 'see-drag--disabled' : ''
])

const rootStyle = computed(() => ({
  zIndex: String(props.zIndex),
  left: innerOffset.value.x + 'px',
  top: innerOffset.value.y + 'px'
}))

const clampOffset = (x: number, y: number): DragOffset => {
  const { width, height } = getWindowSize()
  const pad = boundaryPad.value
  const w = size.value.width
  const h = size.value.height
  const minX = pad.left
  const minY = pad.top
  const maxX = Math.max(minX, width - w - pad.right)
  const maxY = Math.max(minY, height - h - pad.bottom)
  return {
    x: Math.min(maxX, Math.max(minX, x)),
    y: Math.min(maxY, Math.max(minY, y))
  }
}

const applyAttract = (offset: DragOffset): DragOffset => {
  if (!props.isAttract) return offset
  const { width } = getWindowSize()
  const pad = boundaryPad.value
  const w = size.value.width
  const center = offset.x + w / 2
  const nextX = center < width / 2 ? pad.left : Math.max(pad.left, width - w - pad.right)
  return { x: nextX, y: offset.y }
}

const handleClick = () => {
  if (isUnmounted || props.isDisabled) return
  if (moved.value) {
    // 消费拖拽结束后的尾随 tap，避免后续鼠标点击/键盘激活被永久屏蔽
    moved.value = false
    return
  }
  emit('onClick')
}

const handleKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (isUnmounted || props.isDisabled) return
  if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
    e.preventDefault?.()
    moved.value = false
    emit('onClick')
  }
  // #endif
}

const cancelMoveRaf = () => {
  if (moveRaf) {
    cancelRaf(moveRaf)
    moveRaf = 0
  }
}

const flushPendingMove = () => {
  moveRaf = 0
  if (isUnmounted || !pendingOffset) {
    pendingOffset = null
    return
  }
  const next = pendingOffset
  pendingOffset = null
  innerOffset.value = next
  emit('update:offset', next)
  emit('onDrag', next)
}

watch(canDrag, (allowed) => {
  if (!allowed) {
    cancelMoveRaf()
    pendingOffset = null
    dragging.value = false
    moved.value = false
  }
})

const scheduleMoveFlush = () => {
  if (moveRaf) return
  moveRaf = raf(() => {
    flushPendingMove()
  })
}

const onTouchStart = (e: TouchEvent) => {
  if (!canDrag.value) return
  const touches = listTouches(e.touches)
  if (!touches.length) return
  const p = getPoint(touches[0])
  startX = p.x
  startY = p.y
  originX = innerOffset.value.x
  originY = innerOffset.value.y
  dragging.value = true
  moved.value = false
  emit('onDragStart', { ...innerOffset.value })
}

const onTouchMove = (e: TouchEvent) => {
  if (!dragging.value || !canDrag.value) return
  const touches = listTouches(e.touches)
  if (!touches.length) return
  const p = getPoint(touches[0])
  const dx = p.x - startX
  const dy = p.y - startY
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved.value = true

  let nextX = originX
  let nextY = originY
  if (props.direction === 'both' || props.direction === 'x') nextX = originX + dx
  if (props.direction === 'both' || props.direction === 'y') nextY = originY + dy

  const next = clampOffset(nextX, nextY)
  pendingOffset = next
  scheduleMoveFlush()
}

const onTouchEnd = () => {
  if (isUnmounted || !dragging.value) return
  cancelMoveRaf()
  flushPendingMove()
  dragging.value = false
  let next = clampOffset(innerOffset.value.x, innerOffset.value.y)
  next = applyAttract(next)
  innerOffset.value = next
  emit('update:offset', next)
  emit('onDragEnd', next)
}
onBeforeUnmount(() => {
  isUnmounted = true
  dragging.value = false
  cancelMoveRaf()
  pendingOffset = null
})
</script>

<style lang="scss" scoped>
.see-drag {
  position: fixed;
  display: inline-flex;
  max-width: 100vw;
  max-height: 100vh;
}

.see-drag--draggable {
  touch-action: none;
}

.see-drag--dragging {
  opacity: 0.92;
}

.see-drag--disabled {
  opacity: 0.5;
  pointer-events: none;
}
</style>
