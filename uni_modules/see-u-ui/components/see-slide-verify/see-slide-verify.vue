<template>
  <view
    class="see-slide-verify"
    :class="{
      'see-slide-verify--verified': isVerified,
      'see-slide-verify--disabled': isDisabled,
      'see-slide-verify--dragging': isDragging
    }"
    :style="trackStyle"
    role="slider"
    :tabindex="isDisabled || isVerified ? -1 : 0"
    :aria-label="resolvedAria"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="progressPercent"
    :aria-disabled="isDisabled ? 'true' : 'false'"
    @keydown="handleKeydown"
  >
    <view class="see-slide-verify__progress" :class="{ 'see-slide-verify__progress--animate': !isDragging }" :style="progressStyle" />

    <view class="see-slide-verify__text-wrap">
      <slot name="text" :verified="isVerified" :progress="progressPercent">
        <text class="see-slide-verify__text" :class="{ 'see-slide-verify__text--verified': isVerified }">
          {{ isVerified ? resolvedSuccessText : resolvedText }}
        </text>
      </slot>
    </view>

    <view
      class="see-slide-verify__slider"
      :class="{
        'see-slide-verify__slider--animate': !isDragging,
        'see-slide-verify__slider--verified': isVerified
      }"
      :style="sliderStyle"
      @touchstart.stop="handleTouchStart"
      @touchmove.stop.prevent="handleTouchMove"
      @touchend.stop="handleTouchEnd"
      @touchcancel.stop="handleTouchEnd"
      @mousedown.stop="handleMouseDown"
    >
      <slot name="slider" :verified="isVerified">
        <text class="see-slide-verify__icon">{{ isVerified ? '✓' : '»' }}</text>
      </slot>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeSlideVerify 滑动验证
 * @description 拖动滑块至轨道右侧完成人机确认，支持触摸/鼠标、自定义配色、重置与无障碍操作
 * @tutorial https://www.seeuui.cn/components/slide-verify/
 */
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from '../../locale'
import type { SeeSlideVerifyEmits, SeeSlideVerifyExpose, SeeSlideVerifyProps } from './type'

defineOptions({ name: 'SeeSlideVerify' })

const props = withDefaults(defineProps<SeeSlideVerifyProps>(), {
  modelValue: false,
  text: '',
  successText: '',
  height: 44,
  sliderWidth: 48,
  trackWidth: 300,
  radius: 8,
  threshold: 0.95,
  trackBg: '',
  activeBg: '',
  successBg: '',
  sliderBg: '',
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeSlideVerifyEmits>()
const { t } = useI18n()
const instance = getCurrentInstance()

const measuredWidth = ref(0)
const isDragging = ref(false)
const startX = ref(0)
const startTime = ref(0)
const offsetX = ref(0)
const isVerified = ref(Boolean(props.modelValue))

const effectiveTrackWidth = computed(() => {
  const w = measuredWidth.value > 0 ? measuredWidth.value : Number(props.trackWidth) || 300
  return Math.max(w, props.sliderWidth + 1)
})

const maxOffset = computed(() => Math.max(1, effectiveTrackWidth.value - props.sliderWidth))

const progressPercent = computed(() => {
  if (isVerified.value) return 100
  return Math.min(100, Math.max(0, Math.round((offsetX.value / maxOffset.value) * 100)))
})

const resolvedText = computed(() => props.text || t('slideVerify.text'))
const resolvedSuccessText = computed(() => props.successText || t('slideVerify.successText'))
const resolvedAria = computed(() => props.ariaLabel || resolvedText.value)

const trackStyle = computed(() => {
  const style: Record<string, string> = {
    height: props.height + 'px',
    borderRadius: props.radius + 'px'
  }
  if (props.trackBg) style.backgroundColor = props.trackBg
  return style
})

const progressStyle = computed(() => {
  const width = isVerified.value ? effectiveTrackWidth.value : offsetX.value + props.sliderWidth / 2
  const style: Record<string, string> = {
    width: Math.max(0, width) + 'px',
    borderRadius: props.radius + 'px'
  }
  if (isVerified.value && props.successBg) {
    style.backgroundColor = props.successBg
  } else if (!isVerified.value && props.activeBg) {
    style.backgroundColor = props.activeBg
  }
  return style
})

const sliderStyle = computed(() => {
  const x = isVerified.value ? maxOffset.value : offsetX.value
  const style: Record<string, string> = {
    width: props.sliderWidth + 'px',
    height: Math.max(24, props.height - 4) + 'px',
    borderRadius: Math.max(2, props.radius - 2) + 'px',
    transform: 'translate3d(' + x + 'px, 0, 0)'
  }
  if (props.sliderBg) style.backgroundColor = props.sliderBg
  return style
})

const measureTrack = () => {
  if (typeof uni !== 'undefined' && typeof uni.createSelectorQuery === 'function') {
    const query = instance?.proxy ? uni.createSelectorQuery().in(instance.proxy) : uni.createSelectorQuery()
    query
      .select('.see-slide-verify')
      .boundingClientRect((rect) => {
        const box = Array.isArray(rect) ? rect[0] : rect
        if (box && typeof box.width === 'number' && box.width > 0) {
          measuredWidth.value = box.width
          if (isVerified.value) {
            offsetX.value = Math.max(1, box.width - props.sliderWidth)
          }
        }
      })
      .exec()
  }
}

watch(
  () => props.modelValue,
  (val) => {
    const next = Boolean(val)
    isVerified.value = next
    offsetX.value = next ? maxOffset.value : 0
  }
)

const getClientX = (e: TouchEvent | MouseEvent | { touches?: Array<{ clientX?: number; pageX?: number }> }): number => {
  const te = e as { touches?: Array<{ clientX?: number; pageX?: number }> }
  if (te.touches && te.touches.length > 0) {
    return te.touches[0].clientX ?? te.touches[0].pageX ?? 0
  }
  const me = e as MouseEvent
  return typeof me.clientX === 'number' ? me.clientX : 0
}

const beginDrag = (clientX: number) => {
  if (props.isDisabled || isVerified.value) return
  measureTrack()
  isDragging.value = true
  startX.value = clientX
  startTime.value = Date.now()
  emit('onStart')
}

const moveDrag = (clientX: number) => {
  if (!isDragging.value || props.isDisabled || isVerified.value) return
  const delta = clientX - startX.value
  offsetX.value = Math.min(maxOffset.value, Math.max(0, delta))
}

const finishDrag = () => {
  if (!isDragging.value) return
  isDragging.value = false
  const ratio = offsetX.value / maxOffset.value
  const passThreshold = Math.min(1, Math.max(0.5, Number(props.threshold) || 0.95))

  if (ratio >= passThreshold) {
    offsetX.value = maxOffset.value
    isVerified.value = true
    const duration = Math.max(0, Date.now() - startTime.value)
    emit('update:modelValue', true)
    emit('onSuccess', duration)
  } else {
    offsetX.value = 0
    emit('onFail')
  }
}

const handleTouchStart = (e: TouchEvent) => {
  beginDrag(getClientX(e))
}

const handleTouchMove = (e: TouchEvent) => {
  moveDrag(getClientX(e))
}

const handleTouchEnd = () => {
  finishDrag()
}

// #ifdef H5
const handleWindowMouseMove = (e: MouseEvent) => {
  moveDrag(e.clientX)
}

const handleWindowMouseUp = () => {
  window.removeEventListener('mousemove', handleWindowMouseMove)
  window.removeEventListener('mouseup', handleWindowMouseUp)
  finishDrag()
}
// #endif

const handleMouseDown = (e: MouseEvent) => {
  // #ifdef H5
  if (props.isDisabled || isVerified.value) return
  beginDrag(e.clientX)
  window.addEventListener('mousemove', handleWindowMouseMove)
  window.addEventListener('mouseup', handleWindowMouseUp)
  // #endif
}

const handleKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (props.isDisabled || isVerified.value) return
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault?.()
    offsetX.value = maxOffset.value
    isVerified.value = true
    emit('update:modelValue', true)
    emit('onSuccess', 0)
  }
  // #endif
}

const reset = () => {
  isDragging.value = false
  isVerified.value = false
  offsetX.value = 0
  emit('update:modelValue', false)
  emit('onReset')
}

onMounted(() => {
  measureTrack()
  if (isVerified.value) {
    offsetX.value = maxOffset.value
  }
})

onBeforeUnmount(() => {
  // #ifdef H5
  window.removeEventListener('mousemove', handleWindowMouseMove)
  window.removeEventListener('mouseup', handleWindowMouseUp)
  // #endif
})

defineExpose<SeeSlideVerifyExpose>({
  reset
})
</script>

<style lang="scss" scoped>
.see-slide-verify {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  user-select: none;
  background-color: var(--see-bg-color-secondary, #eef1f6);
  border: 1px solid var(--see-border-color, #dcdfe6);

  &--disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  &__progress {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    background-color: var(--see-primary, #3c9cff);
    z-index: 1;

    &--animate {
      transition:
        width 0.25s ease,
        background-color 0.2s ease;
    }
  }

  &--verified &__progress {
    background-color: var(--see-success, #5ac725);
  }

  &__text-wrap {
    position: relative;
    z-index: 2;
    width: 100%;
    text-align: center;
    pointer-events: none;
  }

  &__text {
    font-size: 26rpx;
    color: var(--see-tips-color, #909399);

    &--verified {
      color: #ffffff;
      font-weight: 500;
    }
  }

  &__slider {
    position: absolute;
    left: 2px;
    top: 2px;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--see-bg-color, #ffffff);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.14);
    cursor: grab;

    &--animate {
      transition: transform 0.25s ease;
    }

    &--verified {
      cursor: default;
    }
  }

  &--dragging &__slider {
    cursor: grabbing;
  }

  &__icon {
    font-size: 30rpx;
    font-weight: 600;
    color: var(--see-content-color, #606266);
  }

  &--verified &__icon {
    color: var(--see-success, #5ac725);
  }
}
</style>
