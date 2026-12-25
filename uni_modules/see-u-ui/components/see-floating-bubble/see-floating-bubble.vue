<template>
  <view
    class="see-floating-bubble"
    :class="rootClass"
    :style="rootStyle"
    role="button"
    :aria-label="resolvedAriaLabel"
    :aria-disabled="isDisabled ? 'true' : 'false'"
    :tabindex="isDisabled ? -1 : 0"
    @tap="handleClick"
    @keydown="handleKeydown"
    @touchstart="onTouchStart"
    @touchmove.stop.prevent="onTouchMove"
    @touchend="onTouchEnd"
    @touchcancel="onTouchEnd"
  >
    <slot>
      <text class="see-floating-bubble__icon">{{ icon }}</text>
    </slot>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeFloatingBubble 浮动气泡
 * @description 可拖拽浮动气泡，支持轴向限制、松手吸边与受控 offset，适合客服/活动入口
 * @tutorial https://www.seeuui.cn/components/floating-bubble/
 * @property {Object} offset 气泡偏移 { x, y }（px），支持 v-model:offset
 * @property {'both'|'x'|'y'|'lock'} axis 拖拽轴向
 * @property {String|Boolean} magnetic 松手吸边轴向（''|x|y|true）
 * @property {Number|Object} gap 边缘间距（px）
 * @property {String} icon 图标
 * @property {Number} size 直径（rpx）
 * @property {Number} zIndex 层级
 * @property {String} bgColor 背景色
 * @property {String} color 前景色
 * @property {Boolean} isDisabled 是否禁用
 * @property {String} ariaLabel 无障碍标签
 * @property {Number} right 初始距右（px）
 * @property {Number} bottom 初始距底（px）
 * @property {Number} left 初始距左（px）
 * @property {Number} top 初始距顶（px）
 * @event {Function} onClick 点击
 * @event {Function} update:offset 偏移变化
 * @event {Function} onOffsetChange 拖拽结束
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { raf, cancelRaf, type RafHandle } from '../../utils/shared/raf'
import type { FloatingBubbleGap, FloatingBubbleMagnetic, FloatingBubbleOffset, SeeFloatingBubbleEmits, SeeFloatingBubbleProps } from './type'

defineOptions({ name: 'SeeFloatingBubble' })

const props = withDefaults(defineProps<SeeFloatingBubbleProps>(), {
  axis: 'both',
  magnetic: 'x',
  gap: 24,
  icon: '💬',
  size: 96,
  zIndex: 999,
  bgColor: 'var(--see-primary, #3c9cff)',
  color: 'var(--see-dark-text, #fff)',
  isDisabled: false,
  ariaLabel: '',
  right: 24,
  bottom: 24
})

const emit = defineEmits<SeeFloatingBubbleEmits>()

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

const rpxToPx = (rpx: number) => {
  const { width } = getWindowSize()
  return (rpx / 750) * width
}

const resolveGap = (): FloatingBubbleGap => {
  if (typeof props.gap === 'number') return { x: props.gap, y: props.gap }
  return { x: props.gap?.x ?? 24, y: props.gap?.y ?? 24 }
}

const resolveMagnetic = (): FloatingBubbleMagnetic => {
  if (props.magnetic === true) return 'x'
  if (props.magnetic === false) return ''
  return props.magnetic || ''
}

const sizePx = computed(() => rpxToPx(props.size))

const resolveInitialOffset = (): FloatingBubbleOffset => {
  const { width, height } = getWindowSize()
  const size = sizePx.value
  const gap = resolveGap()

  let x: number
  if (props.left !== undefined) x = props.left
  else if (props.right !== undefined) x = Math.max(gap.x, width - size - props.right)
  else x = Math.max(gap.x, width - size - 24)

  let y: number
  if (props.top !== undefined) y = props.top
  else if (props.bottom !== undefined) y = Math.max(gap.y, height - size - props.bottom)
  else y = Math.max(gap.y, height - size - 24)

  return { x, y }
}

const innerOffset = ref<FloatingBubbleOffset>(props.offset ? { ...props.offset } : resolveInitialOffset())
const dragging = ref(false)
const moved = ref(false)

let startX = 0
let startY = 0
let originX = 0
let originY = 0
/** Coalesce bubble drag offset writes to one frame (fewer re-renders / setData). */
let moveRaf: RafHandle = 0
let pendingOffset: FloatingBubbleOffset | null = null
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
  () => [props.left, props.right, props.top, props.bottom, props.size] as const,
  () => {
    if (props.offset || dragging.value) return
    innerOffset.value = resolveInitialOffset()
  }
)

const canDrag = computed(() => !props.isDisabled && props.axis !== 'lock')

const rootClass = computed(() => [
  canDrag.value ? 'see-floating-bubble--draggable' : '',
  dragging.value ? 'see-floating-bubble--dragging' : '',
  props.isDisabled ? 'see-floating-bubble--disabled' : ''
])

const rootStyle = computed(() => ({
  width: props.size + 'rpx',
  height: props.size + 'rpx',
  zIndex: String(props.zIndex),
  left: innerOffset.value.x + 'px',
  top: innerOffset.value.y + 'px',
  background: props.bgColor,
  color: props.color,
  fontSize: Math.round(props.size * 0.42) + 'rpx'
}))

const resolvedAriaLabel = computed(() => props.ariaLabel || '浮动气泡')

const clampOffset = (x: number, y: number): FloatingBubbleOffset => {
  const { width, height } = getWindowSize()
  const size = sizePx.value
  const gap = resolveGap()
  const maxX = Math.max(gap.x, width - size - gap.x)
  const maxY = Math.max(gap.y, height - size - gap.y)
  return {
    x: Math.min(maxX, Math.max(gap.x, x)),
    y: Math.min(maxY, Math.max(gap.y, y))
  }
}

const applyMagnet = (offset: FloatingBubbleOffset): FloatingBubbleOffset => {
  const magnetic = resolveMagnetic()
  if (!magnetic) return offset
  const { width, height } = getWindowSize()
  const size = sizePx.value
  const gap = resolveGap()
  const next = { ...offset }

  if (magnetic === 'x') {
    const center = offset.x + size / 2
    next.x = center < width / 2 ? gap.x : Math.max(gap.x, width - size - gap.x)
  }
  if (magnetic === 'y') {
    const center = offset.y + size / 2
    next.y = center < height / 2 ? gap.y : Math.max(gap.y, height - size - gap.y)
  }
  return next
}

const emitOffset = (offset: FloatingBubbleOffset, ended = false) => {
  if (isUnmounted) return
  emit('update:offset', offset)
  if (ended) emit('onOffsetChange', offset)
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
  emitOffset(next, false)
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
  if (props.axis === 'both' || props.axis === 'x') nextX = originX + dx
  if (props.axis === 'both' || props.axis === 'y') nextY = originY + dy

  const next = clampOffset(nextX, nextY)
  pendingOffset = next
  scheduleMoveFlush()
}

const onTouchEnd = () => {
  if (isUnmounted || !dragging.value) return
  cancelMoveRaf()
  flushPendingMove()
  dragging.value = false
  if (!canDrag.value) return

  const next = applyMagnet(innerOffset.value)
  innerOffset.value = next
  emitOffset(next, true)
}

onBeforeUnmount(() => {
  isUnmounted = true
  dragging.value = false
  cancelMoveRaf()
  pendingOffset = null
})
</script>

<style lang="scss" scoped>
.see-floating-bubble {
  position: fixed;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  box-shadow: var(--see-floating-bubble-shadow, 0 8rpx 28rpx rgba(0, 0, 0, 0.2));
  transition:
    opacity 0.2s ease,
    transform 0.2s ease,
    left 0.2s ease,
    top 0.2s ease;
  overflow: hidden;
}

.see-floating-bubble--draggable {
  touch-action: none;
}

.see-floating-bubble--dragging {
  transition: none;
  opacity: 0.92;
  transform: scale(1.04);
}

.see-floating-bubble--disabled {
  opacity: 0.45;
  pointer-events: none;
}

.see-floating-bubble__icon {
  line-height: 1;
  font-size: inherit;
}

.see-floating-bubble:active:not(.see-floating-bubble--disabled):not(.see-floating-bubble--dragging) {
  transform: scale(0.96);
  opacity: 0.92;
}
</style>
