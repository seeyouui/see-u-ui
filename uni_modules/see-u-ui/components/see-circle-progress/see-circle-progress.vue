<template>
  <view
    class="see-circle-progress"
    :class="rootClasses"
    :style="rootStyle"
    role="progressbar"
    :aria-valuemin="0"
    :aria-valuemax="100"
    :aria-valuenow="safePercentage"
    :aria-label="displayText"
  >
    <view class="see-circle-progress__outer" :style="outerStyle">
      <view class="see-circle-progress__half see-circle-progress__half--right">
        <view class="see-circle-progress__bar see-circle-progress__bar--right" :style="rightBarStyle" />
      </view>
      <view class="see-circle-progress__half see-circle-progress__half--left">
        <view class="see-circle-progress__bar see-circle-progress__bar--left" :style="leftBarStyle" />
      </view>
      <view class="see-circle-progress__inner" :style="innerStyle">
        <slot name="text" :percentage="safePercentage">
          <text v-if="showText" class="see-circle-progress__text" :style="textStyle">{{ displayText }}</text>
        </slot>
      </view>
    </view>
    <slot />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeCircleProgress 环形进度条
 * @description 环形进度展示，支持状态色、自定义尺寸/线宽、起始方位、填充色、中心文案插槽，H5 / 小程序 / App 通用（CSS 半环实现）
 * @tutorial https://www.seeuui.cn/components/circle-progress/
 * @property {Number} percentage 当前进度（相对 max）
 * @property {Number} max 最大值
 * @property {String} size 直径
 * @property {String} strokeWidth 环宽
 * @property {String} trackColor 轨道颜色
 * @property {String} activeColor 进度颜色（覆盖 status）
 * @property {String} fillColor 圆环内部填充色
 * @property {String} textColor 中心文字颜色
 * @property {String} textSize 中心文字字号
 * @property {'top'|'right'|'bottom'|'left'} startPosition 进度起始位置
 * @property {'normal'|'success'|'warning'|'error'} status 状态
 * @property {Boolean} showText 是否显示中心文字
 * @property {Function} format 文案格式化
 * @property {Boolean} clockwise 是否顺时针
 * @property {Boolean} inactive 是否禁用色
 * @property {Number} duration 动画时长 ms
 */
import { computed, watch } from 'vue'
import type { SeeCircleProgressProps } from './type'

defineOptions({ name: 'SeeCircleProgress' })

const props = withDefaults(defineProps<SeeCircleProgressProps>(), {
  percentage: 0,
  max: 100,
  size: '160rpx',
  strokeWidth: '12rpx',
  trackColor: 'var(--see-fill-color-light, #f2f3f5)',
  activeColor: '',
  fillColor: 'var(--see-bg-color, #ffffff)',
  textColor: 'var(--see-text-color, #303133)',
  textSize: '28rpx',
  startPosition: 'top',
  status: 'normal',
  showText: true,
  clockwise: true,
  inactive: false,
  duration: 300
})

const emit = defineEmits<{
  (e: 'onChange', percentage: number): void
  (e: 'onComplete'): void
}>()

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const safePercentage = computed(() => {
  const max = props.max > 0 ? props.max : 100
  return Math.round(clamp((props.percentage / max) * 100, 0, 100) * 100) / 100
})

const statusColor = computed(() => {
  if (props.inactive) return 'var(--see-disabled-color, #c8c9cc)'
  if (props.activeColor) return props.activeColor
  const colors = {
    normal: 'var(--see-primary, #2979ff)',
    success: 'var(--see-success, #67c23a)',
    warning: 'var(--see-warning, #e6a23c)',
    error: 'var(--see-error, #f56c6c)'
  }
  return colors[props.status]
})

const displayText = computed(() => {
  if (props.format) return props.format(safePercentage.value)
  return safePercentage.value + '%'
})

const startRotate = computed(() => {
  const map = { top: 0, right: 90, bottom: 180, left: 270 }
  return map[props.startPosition] ?? 0
})

const rootClasses = computed(() => [
  'see-circle-progress--' + props.status,
  {
    'is-inactive': props.inactive,
    'is-reverse': !props.clockwise
  }
])

const rootStyle = computed(() => ({
  width: props.size,
  height: props.size
}))

/** compose startPosition rotate with optional scaleX(-1) for counterclockwise */
const outerStyle = computed(() => {
  const rotate = 'rotate(' + startRotate.value + 'deg)'
  return {
    backgroundColor: props.trackColor,
    transform: props.clockwise ? rotate : 'scaleX(-1) ' + rotate
  }
})

const innerStyle = computed(() => {
  const counter = 'rotate(' + -startRotate.value + 'deg)'
  return {
    inset: props.strokeWidth,
    backgroundColor: props.fillColor,
    // keep center content upright (and un-mirrored when reversed)
    transform: props.clockwise ? counter : 'scaleX(-1) ' + counter
  }
})

const textStyle = computed(() => ({
  color: props.textColor,
  fontSize: props.textSize
}))

/** 右半环：0–50% 从 -135deg 转到 45deg；>50% 固定 45deg */
const rightBarStyle = computed(() => {
  const p = safePercentage.value
  const deg = p <= 50 ? -135 + (p / 50) * 180 : 45
  const color = statusColor.value
  return {
    borderTopColor: color,
    borderRightColor: color,
    borderWidth: props.strokeWidth,
    transform: 'rotate(' + deg + 'deg)',
    transitionDuration: props.duration + 'ms'
  }
})

/** 左半环：<=50% 停在 -135deg；>50% 从 -135deg 转到 45deg */
const leftBarStyle = computed(() => {
  const p = safePercentage.value
  const deg = p <= 50 ? -135 : -135 + ((p - 50) / 50) * 180
  const color = statusColor.value
  return {
    borderBottomColor: color,
    borderLeftColor: color,
    borderWidth: props.strokeWidth,
    transform: 'rotate(' + deg + 'deg)',
    transitionDuration: props.duration + 'ms'
  }
})

watch(
  safePercentage,
  (value, oldValue) => {
    if (value !== oldValue) emit('onChange', value)
    if (value >= 100 && oldValue !== 100) emit('onComplete')
  },
  { immediate: true }
)
</script>

<style lang="scss" scoped>
.see-circle-progress {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.see-circle-progress__outer {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  overflow: hidden;
}

.see-circle-progress__half {
  position: absolute;
  top: 0;
  width: 50%;
  height: 100%;
  overflow: hidden;
}

.see-circle-progress__half--left {
  left: 0;
}

.see-circle-progress__half--right {
  right: 0;
}

.see-circle-progress__bar {
  position: absolute;
  top: 0;
  width: 200%;
  height: 100%;
  box-sizing: border-box;
  border-style: solid;
  border-color: transparent;
  border-radius: 50%;
  transition-property: transform, border-color;
  transition-timing-function: ease;
}

.see-circle-progress__bar--right {
  right: 0;
  border-top-color: currentColor;
  border-right-color: currentColor;
}

.see-circle-progress__bar--left {
  left: 0;
  border-bottom-color: currentColor;
  border-left-color: currentColor;
}

.see-circle-progress__inner {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  z-index: 1;
  box-sizing: border-box;
}

.see-circle-progress__text {
  color: var(--see-text-color, #303133);
  font-size: 28rpx;
  line-height: 1;
}
</style>
