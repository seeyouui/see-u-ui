<template>
  <view
    class="see-floating-panel"
    :class="rootClass"
    :style="rootStyle"
    role="dialog"
    :aria-label="ariaLabel || '浮动面板'"
    :aria-valuenow="Math.round(currentHeight)"
    :aria-valuemin="Math.round(resolvedAnchors[0] || 0)"
    :aria-valuemax="Math.round(resolvedAnchors[resolvedAnchors.length - 1] || 0)"
  >
    <view
      class="see-floating-panel__header"
      role="slider"
      :aria-label="ariaHeaderLabel || '拖动调整高度'"
      :aria-valuenow="Math.round(currentHeight)"
      :aria-valuemin="Math.round(resolvedAnchors[0] || 0)"
      :aria-valuemax="Math.round(resolvedAnchors[resolvedAnchors.length - 1] || 0)"
      tabindex="0"
      @keydown="onHeaderKeydown"
      @touchstart.stop="onHeaderTouchStart"
      @touchmove.stop.prevent="onTouchMove"
      @touchend.stop="onTouchEnd"
      @touchcancel.stop="onTouchEnd"
    >
      <slot name="header">
        <view class="see-floating-panel__bar" aria-hidden="true" />
      </slot>
    </view>
    <view
      class="see-floating-panel__content"
      :class="{ 'see-floating-panel__content--lock': isLockScroll && !dragging }"
      @touchstart="onContentTouchStart"
      @touchmove="onContentTouchMove"
      @touchend="onTouchEnd"
      @touchcancel="onTouchEnd"
    >
      <slot />
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeFloatingPanel 浮动面板
 * @description 固定在页面底部的可拖拽浮动面板，支持多锚点吸附
 * @tutorial https://www.seeuui.cn/components/floating-panel/
 * @property {Number} height 当前高度（px），支持 v-model:height
 * @property {Number[]} anchors 锚点高度列表
 * @property {Number} duration 过渡时长（秒）
 * @property {Boolean} isContentDraggable 内容区是否可拖
 * @property {Boolean} isLockScroll 非拖拽时锁定背景滚动
 * @property {Boolean} isSafeArea 底部安全区
 * @property {Number} zIndex 层级
 * @property {String} customClass 自定义 class
 * @event {Function} update:height 高度同步
 * @event {Function} onHeightChange 拖拽结束高度变化
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { raf, cancelRaf, type RafHandle } from '../../utils/shared/raf'
import type { SeeFloatingPanelEmits, SeeFloatingPanelProps } from './type'

defineOptions({ name: 'SeeFloatingPanel' })

const props = withDefaults(defineProps<SeeFloatingPanelProps>(), {
  height: 0,
  duration: 0.3,
  isContentDraggable: true,
  isLockScroll: false,
  isSafeArea: true,
  zIndex: 999,
  customClass: '',
  ariaLabel: '',
  ariaHeaderLabel: ''
})

const emit = defineEmits<SeeFloatingPanelEmits>()

const getWindowHeight = () => {
  try {
    const info = uni.getSystemInfoSync()
    return Number(info.windowHeight) || Number(info.screenHeight) || 667
  } catch {
    // #ifdef H5
    if (typeof window !== 'undefined' && window.innerHeight) return window.innerHeight
    // #endif
    return 667
  }
}

const resolvedAnchors = computed(() => {
  const list = (props.anchors && props.anchors.length ? [...props.anchors] : [100, Math.round(getWindowHeight() * 0.6)])
    .map((n) => Math.max(0, Number(n) || 0))
    .sort((a, b) => a - b)
  return list.length ? list : [100]
})

const currentHeight = ref(0)
const dragging = ref(false)
const startY = ref(0)
const startHeight = ref(0)
/** Coalesce panel height writes during drag to one frame. */
let moveRaf: RafHandle = 0
let pendingHeight: number | null = null
/** 卸载标记：防止卸载后 rAF 回调或延迟 snapTo 继续写状态/emit */
let isUnmounted = false
const animating = ref(false)

const clampToRange = (h: number) => {
  const anchors = resolvedAnchors.value
  const min = anchors[0]
  const max = anchors[anchors.length - 1]
  return Math.min(max, Math.max(min, h))
}

const nearestAnchor = (h: number) => {
  const anchors = resolvedAnchors.value
  let best = anchors[0]
  let bestDist = Math.abs(h - best)
  for (let i = 1; i < anchors.length; i++) {
    const d = Math.abs(h - anchors[i])
    if (d < bestDist) {
      best = anchors[i]
      bestDist = d
    }
  }
  return best
}

const setHeight = (h: number, withTransition: boolean, emitChange: boolean) => {
  if (isUnmounted) return
  const next = clampToRange(h)
  animating.value = withTransition
  currentHeight.value = next
  emit('update:height', next)
  if (emitChange) emit('onHeightChange', { height: next })
}

const rootClass = computed(() => [
  props.customClass,
  {
    'see-floating-panel--safe': props.isSafeArea,
    'see-floating-panel--dragging': dragging.value
  }
])

const rootStyle = computed(() => {
  const dur = dragging.value || !animating.value ? '0s' : String(props.duration) + 's'
  return {
    height: currentHeight.value + 'px',
    zIndex: String(props.zIndex),
    transitionDuration: dur
  }
})

const cancelMoveRaf = () => {
  if (moveRaf) {
    cancelRaf(moveRaf)
    moveRaf = 0
  }
}

const flushPendingMove = () => {
  moveRaf = 0
  if (isUnmounted || pendingHeight === null) {
    pendingHeight = null
    return
  }
  const next = pendingHeight
  pendingHeight = null
  setHeight(next, false, false)
}

const scheduleMoveFlush = () => {
  if (moveRaf) return
  moveRaf = raf(() => {
    flushPendingMove()
  })
}

const beginDrag = (clientY: number) => {
  if (isUnmounted) return
  dragging.value = true
  animating.value = false
  startY.value = clientY
  startHeight.value = currentHeight.value
}

const moveDrag = (clientY: number) => {
  if (isUnmounted || !dragging.value) return
  const delta = startY.value - clientY
  pendingHeight = startHeight.value + delta
  scheduleMoveFlush()
}

const endDrag = () => {
  if (isUnmounted || !dragging.value) return
  cancelMoveRaf()
  flushPendingMove()
  dragging.value = false
  const snapped = nearestAnchor(currentHeight.value)
  setHeight(snapped, true, true)
}

const touchY = (e: TouchEvent | { touches?: Array<{ clientY: number }>; changedTouches?: Array<{ clientY: number }> }): number | null => {
  const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0])
  return t && typeof t.clientY === 'number' ? t.clientY : null
}

const onHeaderTouchStart = (e: TouchEvent) => {
  const y = touchY(e)
  if (y !== null) beginDrag(y)
}

const onContentTouchStart = (e: TouchEvent) => {
  if (!props.isContentDraggable) return
  const y = touchY(e)
  if (y !== null) beginDrag(y)
}

const onTouchMove = (e: TouchEvent) => {
  const y = touchY(e)
  if (y !== null) moveDrag(y)
}

const onContentTouchMove = (e: TouchEvent) => {
  if (!props.isContentDraggable) return
  const y = touchY(e)
  if (y !== null) moveDrag(y)
}

const onHeaderKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (isUnmounted) return
  const anchors = resolvedAnchors.value
  if (!anchors.length) return
  if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
    e.preventDefault?.()
    const higher = anchors.find((a) => a > currentHeight.value + 0.5)
    snapTo(higher ?? anchors[anchors.length - 1])
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
    e.preventDefault?.()
    let lower: number | undefined
    for (let i = anchors.length - 1; i >= 0; i--) {
      if (anchors[i] < currentHeight.value - 0.5) {
        lower = anchors[i]
        break
      }
    }
    snapTo(lower ?? anchors[0])
  } else if (e.key === 'Home') {
    e.preventDefault?.()
    snapTo(anchors[0])
  } else if (e.key === 'End') {
    e.preventDefault?.()
    snapTo(anchors[anchors.length - 1])
  }
  // #endif
}

const onTouchEnd = () => {
  endDrag()
}

const snapTo = (anchorOrIndex: number) => {
  if (isUnmounted) return
  cancelMoveRaf()
  pendingHeight = null
  dragging.value = false
  const anchors = resolvedAnchors.value
  const asIndex = Number.isInteger(anchorOrIndex) && anchorOrIndex >= 0 && anchorOrIndex < anchors.length && !anchors.includes(anchorOrIndex)
  setHeight(asIndex ? anchors[anchorOrIndex] : anchorOrIndex, true, true)
}

watch(
  () => props.height,
  (h) => {
    if (dragging.value) return
    if (typeof h === 'number' && h > 0 && Math.abs(h - currentHeight.value) > 0.5) {
      setHeight(h, true, false)
    }
  }
)

watch(
  resolvedAnchors,
  (anchors) => {
    if (!anchors.length) return
    if (!currentHeight.value) {
      const initial = props.height > 0 ? props.height : anchors[0]
      setHeight(initial, false, false)
    } else {
      setHeight(currentHeight.value, true, false)
    }
  },
  { immediate: true }
)

onMounted(() => {
  const anchors = resolvedAnchors.value
  const initial = props.height > 0 ? props.height : anchors[0]
  setHeight(initial, false, false)
})

onBeforeUnmount(() => {
  isUnmounted = true
  dragging.value = false
  cancelMoveRaf()
  pendingHeight = null
})

defineExpose({ snapTo })
</script>

<style lang="scss" scoped>
.see-floating-panel {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 32rpx 32rpx 0 0;
  box-shadow: var(--see-floating-panel-shadow, 0 -4rpx 24rpx rgba(0, 0, 0, 0.08));
  transition-property: height;
  transition-timing-function: cubic-bezier(0.18, 0.89, 0.32, 1.28);
  overflow: hidden;
}

.see-floating-panel--safe {
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}

.see-floating-panel__header {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60rpx;
  cursor: grab;
  touch-action: none;
}

.see-floating-panel__bar {
  width: 40rpx;
  height: 6rpx;
  border-radius: 6rpx;
  background: var(--see-border-two-color, #c8c9cc);
}

.see-floating-panel__content {
  flex: 1;
  min-height: 0;
  overflow: auto;
  -webkit-overflow-scrolling: touch;
}

.see-floating-panel__content--lock {
  overflow: hidden;
}
</style>
