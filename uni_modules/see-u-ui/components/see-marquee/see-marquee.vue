<template>
  <view
    class="see-marquee"
    :class="rootClasses"
    role="marquee"
    :aria-label="resolvedAriaLabel"
    :aria-live="isEffectivelyPaused ? 'off' : 'polite'"
    :style="rootStyle"
    @tap="onClick"
    @touchstart="onTouchStart"
    @touchend="onTouchEnd"
    @touchcancel="onTouchEnd"
  >
    <view class="see-marquee__viewport">
      <view class="see-marquee__track" :class="trackClasses" :style="trackStyle">
        <view class="see-marquee__item" :style="itemGapStyle">
          <slot>
            <text class="see-marquee__text">{{ text }}</text>
          </slot>
        </view>
        <view v-if="shouldDuplicate" class="see-marquee__item see-marquee__item--dup" :aria-hidden="true" :style="itemGapStyle">
          <slot>
            <text class="see-marquee__text">{{ text }}</text>
          </slot>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeMarquee 跑马灯
 * @description 通用无限跑马灯：支持左右/上下方向、速度/间距/延迟、触摸暂停与受控暂停，默认插槽可放文字、标签或图片
 * @tutorial https://www.seeuui.cn/components/marquee/
 * @property {String} text 纯文本内容
 * @property {String} direction 滚动方向 left/right/up/down
 * @property {Number} speed 滚动速度 px/s
 * @property {Number} delay 开始前延迟 ms
 * @property {Number|String} gap 两段内容间距
 * @property {Number|String} height 垂直方向容器高度
 * @property {Boolean} isLoop 是否循环
 * @property {Boolean} isPaused 受控暂停
 * @property {Boolean} isPauseOnTouch 触摸暂停
 * @property {Boolean} isForceScroll 内容不足一屏时仍滚动
 * @property {String} ariaLabel 无障碍标签
 * @event {Function} onClick 点击
 */
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, useSlots, watch } from 'vue'
import { createScopedSelectorQuery } from '../../utils/shared/selectorQuery'
import type { SeeMarqueeEmits, SeeMarqueeExpose, SeeMarqueeProps } from './type'

defineOptions({ name: 'SeeMarquee' })

const props = withDefaults(defineProps<SeeMarqueeProps>(), {
  text: '',
  direction: 'left',
  speed: 50,
  delay: 0,
  gap: 24,
  height: 40,
  isLoop: true,
  isPaused: false,
  isPauseOnTouch: true,
  isForceScroll: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeMarqueeEmits>()

const instance = getCurrentInstance()
const slots = useSlots()
let hadSlot = !!slots.default
const isTouchPaused = ref(false)
const isPlaying = ref(false)
const contentSize = ref(0)
const viewportSize = ref(0)
let startTimer: ReturnType<typeof setTimeout> | null = null
let measureTimer: ReturnType<typeof setTimeout> | null = null
let observer: ResizeObserver | undefined
let measureId = 0
let appliedMeasureId = 0
let startOnMeasure = !props.isPaused
let isUnmounted = false

const isHorizontal = computed(() => props.direction === 'left' || props.direction === 'right')

const resolvedAriaLabel = computed(() => props.ariaLabel || props.text || '跑马灯')

const gapCss = computed(() => {
  const g = props.gap
  if (typeof g === 'number') return g + 'px'
  return String(g || '0')
})

const heightCss = computed(() => {
  const h = props.height
  if (typeof h === 'number') return h + 'px'
  return String(h || '40px')
})

const needsScroll = computed(() => {
  if (props.isForceScroll) return true
  if (!contentSize.value || !viewportSize.value) return true
  return contentSize.value > viewportSize.value + 1
})

const shouldDuplicate = computed(() => props.isLoop && needsScroll.value)

const isEffectivelyPaused = computed(() => props.isPaused || (props.isPauseOnTouch && isTouchPaused.value) || !isPlaying.value || !needsScroll.value)

// 测量的是带间距的完整内容块，正好是双份轨道位移的一半。
const durationSec = computed(() => Math.max(contentSize.value / Math.max(props.speed, 1), 0.5))

const rootClasses = computed(() => [
  `see-marquee--${props.direction}`,
  {
    'see-marquee--paused': isEffectivelyPaused.value,
    'see-marquee--vertical': !isHorizontal.value
  }
])

const rootStyle = computed(() => {
  if (isHorizontal.value) return {}
  return { height: heightCss.value }
})

// 由 scoped 样式同时声明动画名称与关键帧。暂停时保留动画，继续时从原位置播放。
const trackClasses = computed(() => ({
  'see-marquee__track--playing': !isEffectivelyPaused.value && shouldDuplicate.value,
  'see-marquee__track--x': shouldDuplicate.value && isHorizontal.value,
  'see-marquee__track--y': shouldDuplicate.value && !isHorizontal.value,
  'see-marquee__track--reverse': props.direction === 'right' || props.direction === 'down'
}))

const trackStyle = computed(() => ({
  animationDuration: durationSec.value + 's',
  animationPlayState: isEffectivelyPaused.value ? 'paused' : 'running'
}))

const itemGapStyle = computed(() => (isHorizontal.value ? { paddingRight: gapCss.value } : { paddingBottom: gapCss.value }))

function clearStartTimer() {
  if (startTimer) {
    clearTimeout(startTimer)
    startTimer = null
  }
}

function clearMeasureTimer() {
  if (measureTimer) {
    clearTimeout(measureTimer)
    measureTimer = null
  }
}

function play() {
  if (isUnmounted) return
  startOnMeasure = false
  clearStartTimer()
  if (props.delay > 0) {
    startTimer = setTimeout(() => {
      startTimer = null
      if (isUnmounted) return
      isPlaying.value = true
    }, props.delay)
  } else {
    isPlaying.value = true
  }
}

function pause() {
  startOnMeasure = false
  clearStartTimer()
  isPlaying.value = false
}

function reset() {
  pause()
  nextTick(() => play())
}

function onClick() {
  emit('onClick')
}

function onTouchStart() {
  if (props.isPauseOnTouch) isTouchPaused.value = true
}

function onTouchEnd() {
  isTouchPaused.value = false
}

function measure() {
  const id = ++measureId
  nextTick(() => {
    if (isUnmounted) return
    const query = createScopedSelectorQuery(instance)
    query.select('.see-marquee__viewport').boundingClientRect()
    query.select('.see-marquee__item').boundingClientRect()
    query.exec((res: Array<{ width?: number; height?: number } | null> | null) => {
      // 连续更新时，更新的查询可能仍在途中。只丢弃落后于已应用结果的回调。
      if (isUnmounted || id <= appliedMeasureId) return
      appliedMeasureId = id
      const [viewport, item] = res || []
      if (viewport && item) {
        const axis = isHorizontal.value ? 'width' : 'height'
        viewportSize.value = viewport[axis] || 0
        contentSize.value = item[axis] || 0
      }
      // 重测只更新尺寸，不能重复开始延迟或覆盖外部 pause()。
      if (startOnMeasure) play()
    })
  })
}

function scheduleMeasure() {
  if (isUnmounted || measureTimer !== null) return
  measureTimer = setTimeout(() => {
    measureTimer = null
    measure()
  }, 50)
}

watch(() => [props.text, props.direction, props.gap, props.height, props.isForceScroll, props.speed], scheduleMeasure)

watch(
  () => props.isPaused,
  (paused) => {
    if (isUnmounted) return
    if (paused) pause()
    else play()
  }
)

function observeSlot() {
  // #ifdef H5
  if (slots.default && typeof ResizeObserver !== 'undefined') {
    const item = instance?.proxy?.$el?.querySelector?.('.see-marquee__item')
    if (item) {
      observer = new ResizeObserver(scheduleMeasure)
      observer.observe(item)
    }
  }
  // #endif
}

onMounted(() => {
  measure()
  observeSlot()
})

// 插槽和尺寸可能在同一轮更新。无观察器时合并重测，尺寸相同就不会再触发渲染。
onUpdated(() => {
  const hasSlot = !!slots.default
  if (!observer && (hasSlot || hadSlot)) scheduleMeasure()
  if (!observer && hasSlot && !hadSlot) observeSlot()
  hadSlot = hasSlot
})

onBeforeUnmount(() => {
  isUnmounted = true
  observer?.disconnect()
  clearStartTimer()
  clearMeasureTimer()
})

defineExpose<SeeMarqueeExpose>({ play, pause, reset })
</script>

<style lang="scss" scoped>
.see-marquee {
  width: 100%;
  overflow: hidden;
  color: var(--see-text-color, #303133);
}

.see-marquee__viewport {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.see-marquee__track {
  display: flex;
  width: max-content;
  will-change: transform;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

.see-marquee--vertical .see-marquee__track {
  flex-direction: column;
  height: max-content;
  width: 100%;
}

.see-marquee__item {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  white-space: nowrap;
}

.see-marquee--vertical .see-marquee__item {
  white-space: normal;
  width: 100%;
}

.see-marquee__text {
  font-size: 28rpx;
  line-height: 1.5;
  white-space: nowrap;
}

.see-marquee--vertical .see-marquee__text {
  white-space: normal;
}

.see-marquee__track--x {
  animation-name: see-marquee-x;
}

.see-marquee__track--y {
  animation-name: see-marquee-y;
}

.see-marquee__track--reverse {
  animation-direction: reverse;
}

@keyframes see-marquee-x {
  to {
    transform: translateX(-50%);
  }
}

@keyframes see-marquee-y {
  to {
    transform: translateY(-50%);
  }
}
</style>
