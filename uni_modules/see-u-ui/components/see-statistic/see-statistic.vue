<template>
  <view class="see-statistic" :class="rootClass" :style="rootStyle" role="group" :aria-label="computedAriaLabel" @tap="handleClick">
    <view v-if="title || $slots.title" class="see-statistic__title" :style="titleStyle">
      <slot name="title">{{ title }}</slot>
    </view>

    <view class="see-statistic__content">
      <view v-if="prefix || $slots.prefix" class="see-statistic__prefix">
        <slot name="prefix">{{ prefix }}</slot>
      </view>

      <text class="see-statistic__value" :style="valueStyle">{{ displayValue }}</text>

      <view v-if="suffix || $slots.suffix" class="see-statistic__suffix">
        <slot name="suffix">{{ suffix }}</slot>
      </view>

      <view v-if="trend !== 'none' && (trendText || trend === 'up' || trend === 'down')" class="see-statistic__trend" :class="trendClass">
        <text class="see-statistic__trend-icon">{{ trendIcon }}</text>
        <text v-if="trendText" class="see-statistic__trend-text">{{ trendText }}</text>
      </view>
    </view>

    <view v-if="description || $slots.description" class="see-statistic__desc">
      <slot name="description">{{ description }}</slot>
    </view>

    <slot name="extra" />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeStatistic 统计数值
 * @description 展示指标数值：标题、前缀/后缀、千分位与精度、可选滚动动画与涨跌趋势
 * @tutorial https://www.seeuui.cn/components/statistic/
 */
import { computed, onMounted, watch } from 'vue'
import { formatCountToValue, useCountTo } from '../../utils/hooks/useCountTo'
import type { SeeStatisticProps, SeeStatisticEmits, SeeStatisticExpose } from './type'

defineOptions({ name: 'SeeStatistic' })

const props = withDefaults(defineProps<SeeStatisticProps>(), {
  title: '',
  value: 0,
  precision: 0,
  prefix: '',
  suffix: '',
  groupSeparator: ',',
  decimalSeparator: '.',
  isAnimate: false,
  startValue: 0,
  duration: 2000,
  trend: 'none',
  trendText: '',
  description: '',
  size: 'default',
  valueColor: 'var(--see-text-color, #303133)',
  titleColor: 'var(--see-tips-color, #909399)',
  align: 'left',
  ariaLabel: ''
})

const emit = defineEmits<SeeStatisticEmits>()

const toNumber = (v: number | string | undefined | null): number => {
  if (v === '' || v === undefined || v === null) return 0
  const n = typeof v === 'number' ? v : Number(String(v).replace(/,/g, ''))
  return Number.isFinite(n) ? n : 0
}

const numericValue = computed(() => toNumber(props.value))

const formatOpts = () => ({
  decimals: props.precision,
  decimal: props.decimalSeparator,
  separator: props.groupSeparator,
  prefix: '',
  suffix: ''
})

const counter = useCountTo({
  startVal: props.startValue,
  endVal: toNumber(props.value),
  duration: props.duration,
  decimals: props.precision,
  decimal: props.decimalSeparator,
  separator: props.groupSeparator,
  useEasing: true,
  onStart: () => emit('onStart'),
  onFinish: () => emit('onFinish')
})

const displayValue = computed(() => {
  if (props.isAnimate) {
    return formatCountToValue(counter.currentValue.value, formatOpts())
  }
  return formatCountToValue(numericValue.value, formatOpts())
})

const rootClass = computed(() => [`see-statistic--${props.size}`, `see-statistic--${props.align}`])

const rootStyle = computed(() => ({}))

const titleStyle = computed(() => ({
  color: props.titleColor
}))

const valueStyle = computed(() => ({
  color: props.valueColor
}))

const trendClass = computed(() => ({
  'see-statistic__trend--up': props.trend === 'up',
  'see-statistic__trend--down': props.trend === 'down'
}))

const trendIcon = computed(() => {
  if (props.trend === 'up') return '↑'
  if (props.trend === 'down') return '↓'
  return ''
})

const computedAriaLabel = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  const parts: string[] = []
  if (props.title) parts.push(props.title)
  parts.push(`${props.prefix}${displayValue.value}${props.suffix}`)
  if (props.trend !== 'none' && props.trendText) {
    parts.push(props.trend === 'up' ? `上升 ${props.trendText}` : props.trend === 'down' ? `下降 ${props.trendText}` : props.trendText)
  }
  if (props.description) parts.push(props.description)
  return parts.join('，')
})

const restart = () => {
  if (!props.isAnimate) return
  counter.reset()
  counter.start()
}

onMounted(() => {
  if (props.isAnimate) {
    counter.reset()
    counter.start()
  }
})

watch(
  () => numericValue.value,
  (v) => {
    if (props.isAnimate) {
      counter.update(v)
    }
  }
)

const handleClick = () => {
  emit('onClick', { value: numericValue.value })
}

defineExpose<SeeStatisticExpose>({
  restart
})
</script>

<style lang="scss" scoped>
.see-statistic {
  display: inline-flex;
  flex-direction: column;
  gap: 8rpx;
  max-width: 100%;
}
.see-statistic--left {
  align-items: flex-start;
  text-align: left;
}
.see-statistic--center {
  align-items: center;
  text-align: center;
}
.see-statistic--right {
  align-items: flex-end;
  text-align: right;
}
.see-statistic__title {
  font-size: 26rpx;
  line-height: 1.4;
}
.see-statistic__content {
  display: inline-flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6rpx;
}
.see-statistic__value {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  line-height: 1.2;
}
.see-statistic__prefix,
.see-statistic__suffix {
  font-weight: 500;
  line-height: 1.2;
}
.see-statistic__trend {
  display: inline-flex;
  align-items: center;
  gap: 2rpx;
  margin-left: 8rpx;
  font-size: 22rpx;
  font-weight: 500;
  color: var(--see-tips-color, #909399);
}
.see-statistic__trend--up {
  color: var(--see-error, #f56c6c);
}
.see-statistic__trend--down {
  color: var(--see-success, #67c23a);
}
.see-statistic__desc {
  font-size: 22rpx;
  color: var(--see-tips-color, #909399);
  line-height: 1.4;
}
.see-statistic--small .see-statistic__title {
  font-size: 22rpx;
}
.see-statistic--small .see-statistic__value {
  font-size: 32rpx;
}
.see-statistic--small .see-statistic__prefix,
.see-statistic--small .see-statistic__suffix {
  font-size: 24rpx;
}
.see-statistic--default .see-statistic__value {
  font-size: 40rpx;
}
.see-statistic--default .see-statistic__prefix,
.see-statistic--default .see-statistic__suffix {
  font-size: 28rpx;
}
.see-statistic--large .see-statistic__title {
  font-size: 28rpx;
}
.see-statistic--large .see-statistic__value {
  font-size: 52rpx;
}
.see-statistic--large .see-statistic__prefix,
.see-statistic--large .see-statistic__suffix {
  font-size: 32rpx;
}
.see-statistic--large .see-statistic__trend {
  font-size: 24rpx;
}
</style>
