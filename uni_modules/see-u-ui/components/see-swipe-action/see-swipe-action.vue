<template>
  <view class="see-swipe-action" :class="{ 'see-swipe-action--disabled': isDisabled }" :aria-disabled="isDisabled ? 'true' : 'false'">
    <!-- 左侧操作按钮 -->
    <view v-if="leftActions.length > 0" class="see-swipe-action__actions see-swipe-action__actions--left" :style="leftActionsStyle">
      <view
        v-for="(action, index) in leftActions"
        :key="index"
        class="see-swipe-action__btn"
        :class="`see-swipe-action__btn--${action.style || 'default'}`"
        :style="getActionStyle(action)"
        role="button"
        :aria-label="action.text || action.icon || '操作'"
        :aria-disabled="action.isDisabled || isDisabled ? 'true' : 'false'"
        :tabindex="action.isDisabled || isDisabled ? -1 : 0"
        @click.stop="handleActionClick(action, index, 'left')"
        @keydown="handleActionKeydown($event, action, index, 'left')"
      >
        <text v-if="action.icon" class="see-swipe-action__btn-icon">{{ action.icon }}</text>
        <text class="see-swipe-action__btn-text">{{ action.text }}</text>
      </view>
    </view>

    <!-- 内容区域 -->
    <view
      class="see-swipe-action__content"
      :style="contentStyle"
      @touchstart="handleTouchStart"
      @touchmove="handleTouchMove"
      @touchend="handleTouchEnd"
      @touchcancel="handleTouchCancel"
      @click="handleContentClick"
    >
      <slot />
    </view>

    <!-- 右侧操作按钮 -->
    <view v-if="rightActions.length > 0" class="see-swipe-action__actions see-swipe-action__actions--right" :style="rightActionsStyle">
      <view
        v-for="(action, index) in rightActions"
        :key="index"
        class="see-swipe-action__btn"
        :class="`see-swipe-action__btn--${action.style || 'default'}`"
        :style="getActionStyle(action)"
        role="button"
        :aria-label="action.text || action.icon || '操作'"
        :aria-disabled="action.isDisabled || isDisabled ? 'true' : 'false'"
        :tabindex="action.isDisabled || isDisabled ? -1 : 0"
        @click.stop="handleActionClick(action, index, 'right')"
        @keydown="handleActionKeydown($event, action, index, 'right')"
      >
        <text v-if="action.icon" class="see-swipe-action__btn-icon">{{ action.icon }}</text>
        <text class="see-swipe-action__btn-text">{{ action.text }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeSwipeAction 滑动单元格
 * @description 列表项左滑/右滑露出操作按钮
 * @tutorial https://www.seeuui.cn/components/swipe-action/
 * @property {Array} leftActions 左侧操作按钮
 * @property {Array} rightActions 右侧操作按钮
 * @property {Boolean} isDisabled 是否禁用滑动
 * @property {Number} threshold 滑动阈值
 * @property {Number} swipeWidth 滑动宽度
 * @property {Boolean} isCloseOnClick 点击操作按钮后是否自动关闭
 * @property {Boolean} isCloseOnTouchOutside 触摸其他区域是否关闭
 * @property {String|Number} name 标识符
 * @property {Boolean} isAnimated 是否启用回弹动画
 * @event {Function} onClick 点击操作按钮
 * @event {Function} onOpen 滑动打开时触发
 * @event {Function} onClose 关闭时触发
 */
import { ref, computed, watch, onMounted, onBeforeUnmount, type CSSProperties } from 'vue'
import { raf, cancelRaf, type RafHandle } from '../../utils/shared/raf'
import type { SeeSwipeActionProps, SeeSwipeActionEmits, SwipeActionItem } from './type'

defineOptions({ name: 'SeeSwipeAction' })

/** 互斥事件名 */
const CLOSE_OTHERS_EVENT = 'see:swipe:close-others'

/** 全局实例计数器（用于默认 name） */
let instanceCounter = 0

const props = withDefaults(defineProps<SeeSwipeActionProps>(), {
  leftActions: () => [],
  rightActions: () => [],
  isDisabled: false,
  threshold: 0.3,
  swipeWidth: 0,
  isCloseOnClick: true,
  isCloseOnTouchOutside: true,
  name: '',
  isAnimated: true
})

const emit = defineEmits<SeeSwipeActionEmits>()

// ==================== 实例标识 ====================

/** 唯一实例 ID（用于互斥，当 name 为空时自动生成） */
const instanceId = `__swipe_${++instanceCounter}`
/** 用于互斥的标识符 */
const effectiveName = computed(() => (props.name !== '' && props.name !== undefined ? props.name : instanceId))

// ==================== 状态管理 ====================

const offsetX = ref(0)
const isSwiping = ref(false)
const openSide = ref<'left' | 'right' | null>(null)

let startX = 0
let startY = 0
let isDragging = false
/** 手势开始时的偏移，保证已打开状态下继续拖拽不会跳回 0 */
let startOffsetX = 0
/** 卸载标记：防止卸载后继续写状态或 emit */
let isUnmounted = false
/** Coalesce swipe offset writes to one frame. */
let moveRaf: RafHandle = 0
let pendingOffsetX: number | null = null

// ==================== 计算属性 ====================

const leftWidth = computed(() => {
  if (props.swipeWidth > 0) return props.swipeWidth
  return props.leftActions.reduce((sum, action) => sum + (action.width || 120), 0)
})

const rightWidth = computed(() => {
  if (props.swipeWidth > 0) return props.swipeWidth
  return props.rightActions.reduce((sum, action) => sum + (action.width || 120), 0)
})

const contentStyle = computed<CSSProperties>(() => ({
  transform: `translateX(${offsetX.value}px)`,
  transition: isSwiping.value ? 'none' : props.isAnimated ? 'transform 300ms cubic-bezier(0.25, 0.8, 0.25, 1)' : 'none'
}))

const leftActionsStyle = computed<CSSProperties>(() => ({
  transform: `translateX(${Math.min(0, offsetX.value + leftWidth.value)}px)`
}))

const rightActionsStyle = computed<CSSProperties>(() => ({
  transform: `translateX(${Math.max(0, offsetX.value - rightWidth.value)}px)`
}))

// ==================== 样式计算 ====================

const getActionStyle = (action: SwipeActionItem): CSSProperties => {
  const style: CSSProperties = {}
  if (action.background) style.backgroundColor = action.background
  if (action.color) style.color = action.color
  if (action.width) style.width = `${action.width}px`
  return style
}

// ==================== 触摸事件 ====================

const cancelMoveRaf = () => {
  if (moveRaf) {
    cancelRaf(moveRaf)
    moveRaf = 0
  }
}

const flushPendingMove = () => {
  moveRaf = 0
  if (isUnmounted || pendingOffsetX === null) {
    pendingOffsetX = null
    return
  }
  offsetX.value = pendingOffsetX
  pendingOffsetX = null
}

const scheduleMoveFlush = () => {
  if (moveRaf) return
  moveRaf = raf(() => {
    flushPendingMove()
  })
}

type TouchLike = { clientX?: number; pageX?: number; clientY?: number; pageY?: number }

const firstTouch = (e: TouchEvent): TouchLike | null => {
  const list = e?.touches as unknown as ArrayLike<TouchLike> | undefined
  if (!list || !list.length) return null
  return list[0] ?? null
}

const touchX = (t: TouchLike) => t.clientX ?? t.pageX ?? 0
const touchY = (t: TouchLike) => t.clientY ?? t.pageY ?? 0

const handleTouchStart = (e: TouchEvent) => {
  if (isUnmounted || props.isDisabled) return
  const touch = firstTouch(e)
  if (!touch) return
  startX = touchX(touch)
  startY = touchY(touch)
  startOffsetX = offsetX.value
  isDragging = false
  isSwiping.value = true
}

const handleTouchMove = (e: TouchEvent) => {
  if (isUnmounted || props.isDisabled || !isSwiping.value) return

  const touch = firstTouch(e)
  if (!touch) return
  const deltaX = touchX(touch) - startX
  const deltaY = touchY(touch) - startY

  // 判断是否为水平滑动
  if (!isDragging) {
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 10) {
      isDragging = true
    } else if (Math.abs(deltaY) > 10) {
      isSwiping.value = false
      return
    }
  }

  if (!isDragging) return

  // 计算偏移量（基于手势开始时的位置）
  let newOffset = startOffsetX + deltaX

  // 限制滑动范围并附加弹性效果
  if (newOffset > leftWidth.value) {
    newOffset = leftWidth.value + (newOffset - leftWidth.value) * 0.3
  } else if (newOffset < -rightWidth.value) {
    newOffset = -rightWidth.value + (newOffset + rightWidth.value) * 0.3
  }

  pendingOffsetX = newOffset
  scheduleMoveFlush()
}

/** 结束手势后归位到打开或关闭状态 */
const settle = () => {
  if (!isDragging) {
    // 未形成水平拖拽（如纵向滚动）：保持原有打开/关闭状态
    restoreSide()
    return
  }

  const thresholdLeft = leftWidth.value * props.threshold
  const thresholdRight = rightWidth.value * props.threshold

  if (offsetX.value > thresholdLeft) {
    // 打开左侧
    open('left')
  } else if (offsetX.value < -thresholdRight) {
    // 打开右侧
    open('right')
  } else {
    // 关闭（未打开时也要回弹到 0，避免停在中间位置）
    if (openSide.value) {
      close()
    } else {
      offsetX.value = 0
    }
  }
}

const restoreSide = () => {
  if (openSide.value === 'left') offsetX.value = leftWidth.value
  else if (openSide.value === 'right') offsetX.value = -rightWidth.value
  else offsetX.value = 0
}

const handleTouchEnd = () => {
  if (isUnmounted) return
  cancelMoveRaf()
  flushPendingMove()
  if (!isSwiping.value) return

  isSwiping.value = false
  if (props.isDisabled) {
    restoreSide()
    isDragging = false
    return
  }
  settle()
  isDragging = false
}

const handleTouchCancel = () => {
  if (isUnmounted) return
  cancelMoveRaf()
  pendingOffsetX = null
  if (!isSwiping.value) return
  isSwiping.value = false
  isDragging = false
  // 手势被系统打断：回到手势前的打开/关闭状态
  restoreSide()
}

watch(
  () => props.isDisabled,
  (disabled) => {
    if (!disabled) return
    cancelMoveRaf()
    pendingOffsetX = null
    isSwiping.value = false
    isDragging = false
    restoreSide()
  }
)

// ==================== 操作方法 ====================

const open = (side: 'left' | 'right') => {
  if (isUnmounted || props.isDisabled) return
  // 通知其他 SwipeAction 关闭
  uni.$emit(CLOSE_OTHERS_EVENT, effectiveName.value)
  if (side === 'left') {
    offsetX.value = leftWidth.value
  } else {
    offsetX.value = -rightWidth.value
  }
  openSide.value = side
  emit('onOpen', side)
}

const close = () => {
  if (!openSide.value) return
  offsetX.value = 0
  openSide.value = null
  emit('onClose')
}

/** 接收其他 SwipeAction 的关闭通知 */
const handleCloseOthers = (name: string | number) => {
  // 如果不是自己发出的事件，且当前是打开状态，则关闭
  if (name !== effectiveName.value && openSide.value) {
    close()
  }
}

const toggle = (side: 'left' | 'right') => {
  if (openSide.value === side) {
    close()
  } else {
    open(side)
  }
}

// ==================== 事件处理 ====================

const handleActionClick = (action: SwipeActionItem, index: number, side: 'left' | 'right') => {
  if (isUnmounted || props.isDisabled || action.isDisabled) return
  emit('onClick', action, index, side)
  if (props.isCloseOnClick) {
    close()
  }
}

const handleContentClick = () => {
  if (props.isCloseOnTouchOutside && openSide.value) {
    close()
  }
}

const handleActionKeydown = (e: KeyboardEvent, action: SwipeActionItem, index: number, side: 'left' | 'right') => {
  // #ifdef H5
  if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
    e.preventDefault?.()
    handleActionClick(action, index, side)
  }
  // #endif
}

// ==================== 生命周期 ====================

onMounted(() => {
  uni.$on(CLOSE_OTHERS_EVENT, handleCloseOthers)
})

onBeforeUnmount(() => {
  isUnmounted = true
  cancelMoveRaf()
  pendingOffsetX = null
  uni.$off(CLOSE_OTHERS_EVENT, handleCloseOthers)
})

// ==================== Expose ====================

defineExpose({
  open,
  close,
  toggle
})
</script>

<style lang="scss" scoped>
.see-swipe-action {
  position: relative;
  overflow: hidden;

  &--disabled {
    .see-swipe-action__content {
      pointer-events: auto;
    }
  }

  &__actions {
    position: absolute;
    top: 0;
    bottom: 0;
    display: flex;

    &--left {
      left: 0;
      transform: translateX(-100%);
    }

    &--right {
      right: 0;
      transform: translateX(100%);
    }
  }

  &__btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 120rpx;
    padding: 0 16rpx;

    &--default {
      background-color: var(--see-info-dark);
      color: var(--see-text);
    }

    &--primary {
      background-color: var(--see-primary);
      color: var(--see-text);
    }

    &--danger {
      background-color: var(--see-error);
      color: var(--see-text);
    }

    &--success {
      background-color: var(--see-success);
      color: var(--see-text);
    }

    &--warning {
      background-color: var(--see-warning);
      color: var(--see-text);
    }
  }

  &__btn-icon {
    font-size: 36rpx;
    margin-bottom: 4rpx;
  }

  &__btn-text {
    font-size: 26rpx;
    white-space: nowrap;
  }

  &__content {
    position: relative;
    z-index: 1;
    background-color: var(--see-bg-color);
  }
}
</style>
