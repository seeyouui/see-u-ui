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
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { createScopedSelectorQuery } from '../../utils/shared/selectorQuery'
import type { MarqueeDirection, SeeMarqueeEmits, SeeMarqueeExpose, SeeMarqueeProps } from './type'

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
const isTouchPaused = ref(false)
const isPlaying = ref(false)
const contentSize = ref(0)
const viewportSize = ref(0)
let startTimer: ReturnType<typeof setTimeout> | null = null
let measureTimer: ReturnType<typeof setTimeout> | null = null
/** 卸载标记：阻止 measure/remountPlay/play 在卸载后写状态或再开定时器 */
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

const isEffectivelyPaused = computed(() => props.isPaused || isTouchPaused.value || !isPlaying.value || !needsScroll.value)

const durationSec = computed(() => {
  const distance = Math.max(contentSize.value + parseGapPx(), 1)
  return Math.max(distance / Math.max(props.speed, 1), 0.5)
})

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

const trackClasses = computed(() => ({
  'see-marquee__track--playing': !isEffectivelyPaused.value && shouldDuplicate.value
}))

const trackStyle = computed(() => {
  const animName = animationName(props.direction)
  return {
    animationName: shouldDuplicate.value ? animName : 'none',
    animationDuration: durationSec.value + 's',
    animationDelay: props.delay + 'ms',
    animationTimingFunction: 'linear',
    animationIterationCount: props.isLoop ? 'infinite' : '1',
    animationPlayState: isEffectivelyPaused.value ? 'paused' : 'running'
  }
})

const itemGapStyle = computed(() => {
  if (isHorizontal.value) {
    return { paddingRight: gapCss.value }
  }
  return { paddingBottom: gapCss.value }
})

function animationName(dir: MarqueeDirection): string {
  switch (dir) {
    case 'right':
      return 'see-marquee-right'
    case 'up':
      return 'see-marquee-up'
    case 'down':
      return 'see-marquee-down'
    default:
      return 'see-marquee-left'
  }
}

function parseGapPx(): number {
  const g = props.gap
  if (typeof g === 'number') return g
  const n = parseFloat(String(g))
  return Number.isFinite(n) ? n : 0
}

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
  if (props.isPauseOnTouch) isTouchPaused.value = false
}

function measure() {
  return new Promise<void>((resolve) => {
    nextTick(() => {
      if (isUnmounted) {
        resolve()
        return
      }
      const query = createScopedSelectorQuery(instance)
      query.select('.see-marquee__viewport').boundingClientRect()
      query.select('.see-marquee__item').boundingClientRect()
      query.exec((res: Array<{ width?: number; height?: number } | null> | null) => {
        if (isUnmounted) {
          resolve()
          return
        }
        const viewport = res?.[0]
        const item = res?.[1]
        if (viewport && item) {
          if (isHorizontal.value) {
            viewportSize.value = viewport.width || 0
            contentSize.value = item.width || 0
          } else {
            viewportSize.value = viewport.height || 0
            contentSize.value = item.height || 0
          }
        }
        resolve()
      })
    })
  })
}

async function remountPlay() {
  await measure()
  if (isUnmounted) return
  if (!props.isPaused) play()
}

watch(
  () => [props.text, props.direction, props.gap, props.height, props.isForceScroll, props.speed],
  () => {
    if (isUnmounted) return
    clearMeasureTimer()
    measureTimer = setTimeout(() => {
      measureTimer = null
      if (isUnmounted) return
      remountPlay()
    }, 50)
  }
)

watch(
  () => props.isPaused,
  (paused) => {
    if (isUnmounted) return
    if (paused) pause()
    else play()
  }
)

onMounted(() => {
  remountPlay()
})

onBeforeUnmount(() => {
  isUnmounted = true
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

@keyframes see-marquee-left {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

@keyframes see-marquee-right {
  from {
    transform: translateX(-50%);
  }
  to {
    transform: translateX(0);
  }
}

@keyframes see-marquee-up {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-50%);
  }
}

@keyframes see-marquee-down {
  from {
    transform: translateY(-50%);
  }
  to {
    transform: translateY(0);
  }
}
</style>
