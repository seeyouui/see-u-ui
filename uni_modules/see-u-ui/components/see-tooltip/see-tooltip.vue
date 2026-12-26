<template>
  <view
    ref="triggerRef"
    class="see-tooltip"
    @click="handleTriggerClick"
    @longpress="handleLongPress"
    @touchstart="handleTouchStart"
    @touchend="handleTouchEnd"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <!-- 触发器插槽 -->
    <slot />

    <!-- 提示内容 -->
    <view
      v-show="isVisible"
      ref="popoverRef"
      class="see-tooltip__content"
      :class="contentClasses"
      :style="contentStyle"
      role="tooltip"
      :aria-hidden="isVisible ? 'false' : 'true'"
    >
      <!-- 箭头 -->
      <view v-if="isShowArrow" class="see-tooltip__arrow" :class="arrowClasses" :style="arrowStyle" />
      <!-- 内容 -->
      <view class="see-tooltip__inner">
        <slot name="content">
          <text class="see-tooltip__text">{{ content }}</text>
        </slot>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeTooltip 长按提示
 * @description 长按或悬停时显示的文字提示气泡
 * @tutorial https://www.seeuui.cn/components/tooltip/
 * @property {String} content 提示文字
 * @property {String} position 提示位置
 * @property {String} trigger 触发方式
 * @property {Boolean} show 手动控制显示
 * @property {Number} delay 延迟显示时间
 * @property {Number} hideDelay 延迟隐藏时间
 * @property {String} maxWidth 最大宽度
 * @property {String} effect 显示效果
 * @property {Number} offset 偏移距离
 * @property {Number} zIndex z-index
 * @property {Boolean} isDisabled 是否禁用
 * @property {Boolean} isShowArrow 是否显示箭头
 * @property {Boolean} isAnimated 是否启用动画
 * @property {Number} duration 动画时长
 * @event {Function} onOpen 显示时触发
 * @event {Function} onClose 隐藏时触发
 */
import { ref, computed, watch, onMounted, onUnmounted, type CSSProperties } from 'vue'
import type { SeeTooltipProps, SeeTooltipEmits } from './type'
import { useFloatingPosition } from '../../utils/shared/popover'

defineOptions({ name: 'SeeTooltip' })

const props = withDefaults(defineProps<SeeTooltipProps>(), {
  content: '',
  position: 'top',
  trigger: 'longpress',
  show: false,
  delay: 200,
  hideDelay: 200,
  maxWidth: '400rpx',
  effect: 'dark',
  offset: 8,
  zIndex: 2000,
  isDisabled: false,
  isShowArrow: true,
  isAnimated: true,
  duration: 200
})

const emit = defineEmits<SeeTooltipEmits>()

// ==================== 状态管理 ====================

const isVisible = ref(props.trigger === 'manual' ? props.show : false)
const { triggerRef, popoverRef, computedPosition, positionStyle, updatePosition } = useFloatingPosition('see-tooltip', props, isVisible)

let showTimer: ReturnType<typeof setTimeout> | null = null
let hideTimer: ReturnType<typeof setTimeout> | null = null
let isUnmounted = false

// ==================== 计算属性 ====================

const contentClasses = computed(() => [
  `see-tooltip__content--${computedPosition.value}`,
  `see-tooltip__content--${props.effect}`,
  {
    'see-tooltip__content--animated': props.isAnimated
  }
])

const contentStyle = computed<CSSProperties>(() => ({
  maxWidth: props.maxWidth,
  zIndex: props.zIndex,
  position: 'fixed',
  ...positionStyle.value
}))

const arrowClasses = computed(() => [`see-tooltip__arrow--${computedPosition.value}`, `see-tooltip__arrow--${props.effect}`])

const arrowStyle = computed<CSSProperties>(() => ({}))

// ==================== 定时器管理 ====================

const clearTimers = () => {
  if (showTimer) {
    clearTimeout(showTimer)
    showTimer = null
  }
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
}

// ==================== 显示/隐藏 ====================

const show = () => {
  if (props.isDisabled || isUnmounted) return
  clearTimers()
  showTimer = setTimeout(() => {
    showTimer = null
    if (isUnmounted) return
    isVisible.value = true
    emit('onOpen')
    emit('update:show', true)
    updatePosition()
  }, props.delay)
}

const hide = () => {
  clearTimers()
  hideTimer = setTimeout(() => {
    hideTimer = null
    if (isUnmounted) return
    isVisible.value = false
    emit('onClose')
    emit('update:show', false)
  }, props.hideDelay)
}

// ==================== 事件处理 ====================

const handleTriggerClick = () => {
  if (props.trigger === 'click') {
    if (isVisible.value) {
      hide()
    } else {
      show()
    }
  }
}

const handleLongPress = () => {
  if (props.trigger === 'longpress') {
    show()
  }
}

const handleTouchStart = () => {
  // 长按触发在 longpress 事件中处理
}

const handleTouchEnd = () => {
  if (props.trigger === 'longpress') {
    if (isVisible.value) {
      hide()
    } else {
      // 尚未达到 delay 即松手时取消待执行的 showTimer，防止松手后气泡滞留显示
      clearTimers()
    }
  }
}

const handleMouseEnter = () => {
  // #ifdef H5
  if (props.trigger === 'hover') {
    show()
  }
  // #endif
}

const handleMouseLeave = () => {
  // #ifdef H5
  if (props.trigger === 'hover') {
    hide()
  }
  // #endif
}

// ==================== 监听 ====================

watch(
  () => props.show,
  (val) => {
    if (props.trigger === 'manual') {
      if (val) {
        show()
      } else {
        hide()
      }
    }
  }
)

// ==================== 生命周期 ====================

onMounted(() => {
  if (props.trigger === 'manual' && props.show) {
    updatePosition()
  }
})

onUnmounted(() => {
  isUnmounted = true
  clearTimers()
})

// ==================== Expose ====================

defineExpose({
  show,
  hide,
  updatePosition
})
</script>

<style lang="scss" scoped>
.see-tooltip {
  display: inline-block;
  position: relative;

  &__content {
    position: fixed;
    z-index: 2000;
    pointer-events: auto;

    &--animated {
      animation: see-tooltip-fade 200ms ease;
    }

    &--dark {
      background-color: rgba(0, 0, 0, 0.8);
      border-radius: 8rpx;
      padding: 12rpx 20rpx;
    }

    &--light {
      background-color: var(--see-bg-color);
      border: 1px solid var(--see-border-four-color);
      border-radius: 8rpx;
      padding: 12rpx 20rpx;
      box-shadow: var(--see-shadow-medium);
    }
  }

  &__inner {
    position: relative;
    z-index: 1;
  }

  &__text {
    font-size: 24rpx;
    line-height: 1.4;
    word-break: break-all;

    .see-tooltip__content--dark & {
      color: var(--see-dark-text, #ffffff);
    }

    .see-tooltip__content--light & {
      color: var(--see-main-color);
    }
  }

  &__arrow {
    position: absolute;
    width: 10rpx;
    height: 10rpx;
    transform: rotate(45deg);

    &--dark {
      background-color: rgba(0, 0, 0, 0.8);
    }

    &--light {
      background-color: var(--see-bg-color);
      border: 1px solid var(--see-border-four-color);
    }

    // 箭头位置
    &--top {
      bottom: -5rpx;
      left: 50%;
      margin-left: -5rpx;
    }

    &--top-left {
      bottom: -5rpx;
      left: 20rpx;
    }

    &--top-right {
      bottom: -5rpx;
      right: 20rpx;
    }

    &--bottom {
      top: -5rpx;
      left: 50%;
      margin-left: -5rpx;
    }

    &--bottom-left {
      top: -5rpx;
      left: 20rpx;
    }

    &--bottom-right {
      top: -5rpx;
      right: 20rpx;
    }

    &--left {
      right: -5rpx;
      top: 50%;
      margin-top: -5rpx;
    }

    &--left-top {
      right: -5rpx;
      top: 20rpx;
    }

    &--left-bottom {
      right: -5rpx;
      bottom: 20rpx;
    }

    &--right {
      left: -5rpx;
      top: 50%;
      margin-top: -5rpx;
    }

    &--right-top {
      left: -5rpx;
      top: 20rpx;
    }

    &--right-bottom {
      left: -5rpx;
      bottom: 20rpx;
    }
  }
}

@keyframes see-tooltip-fade {
  from {
    opacity: 0;
    transform: translateY(4rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
