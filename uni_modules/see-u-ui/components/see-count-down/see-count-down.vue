<script lang="ts" setup>
/**
 * SeeCountDown 倒计时
 * @description 用于验证码倒计时、活动倒计时、支付剩余时间和订单超时关闭。
 */
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import { useCountdown } from '../../utils/hooks/useCountdown'
import type { CountdownTimeData } from '../../utils/hooks/useCountdown'
import type { SeeCountDownProps } from './type'

defineOptions({ name: 'SeeCountDown' })

const props = withDefaults(defineProps<SeeCountDownProps>(), {
  time: 0,
  format: '',
  autoStart: true,
  millisecond: false,
  interval: 0,
  serverTime: undefined,
  endTime: undefined,
  separator: ':',
  showDays: false,
  zeroPad: true,
  textColor: 'var(--see-text-color, #303133)',
  fontSize: '28rpx',
  block: false,
  ariaLabel: '',
  ariaLive: 'off'
})

const emit = defineEmits<{
  (e: 'onChange', timeData: CountdownTimeData): void
  (e: 'onFinish'): void
  (e: 'onStart'): void
  (e: 'onPause'): void
  (e: 'onReset'): void
}>()

// time 非有限数（NaN、Infinity）或非数字时按 0 处理，负数按 0 处理，避免显示 NaN
const sanitizeTime = (value: unknown): number => {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value
  if (typeof n !== 'number' || !Number.isFinite(n)) return 0
  return Math.max(0, n)
}

// 非有限数的 endTime / serverTime 视为未传入
const finiteOrUndefined = (value: unknown): number | undefined => (typeof value === 'number' && Number.isFinite(value) ? value : undefined)

const resolveTime = () =>
  finiteOrUndefined(props.endTime) !== undefined
    ? Math.max(0, (props.endTime as number) - (finiteOrUndefined(props.serverTime) ?? Date.now()))
    : sanitizeTime(props.time)

const countdown = useCountdown({
  time: sanitizeTime(props.time),
  interval: props.interval || (props.millisecond ? 16 : 1000),
  millisecond: props.millisecond,
  serverTime: finiteOrUndefined(props.serverTime),
  endTime: finiteOrUndefined(props.endTime),
  onChange: (timeData) => emit('onChange', timeData),
  onFinish: () => emit('onFinish')
})

let isUnmounted = false
onBeforeUnmount(() => {
  isUnmounted = true
})

// 响应 props 变更：time/endTime/serverTime 变化时重置倒计时；变化前正在运行且新时长大于 0 时继续运行
watch(
  () => [props.time, props.serverTime, props.endTime],
  () => {
    if (isUnmounted) return
    const wasRunning = countdown.isRunning.value
    countdown.reset(resolveTime())
    if (wasRunning) countdown.start()
  }
)

const displayFormat = computed(() => {
  if (props.format) return props.format
  const base = props.showDays ? 'DD:HH:mm:ss' : 'HH:mm:ss'
  const millisecond = props.millisecond ? '.SSS' : ''
  return `${base}${millisecond}`
})

// 按完整占位符替换，避免 sss、SS 这类连续写法被拆成 ss + s 或 S + S
const formatTokens = (timeData: CountdownTimeData, format: string) => {
  const pad = (value: number, length = 2) => String(value).padStart(length, '0')
  const tokens: Record<string, string> = {
    DD: pad(timeData.days),
    D: String(timeData.days),
    HH: pad(timeData.hours),
    H: String(timeData.hours),
    hh: pad(timeData.hours),
    h: String(timeData.hours),
    mm: pad(timeData.minutes),
    m: String(timeData.minutes),
    ss: pad(timeData.seconds),
    s: String(timeData.seconds),
    SSS: pad(timeData.milliseconds, 3),
    SS: pad(timeData.milliseconds, 3).slice(0, 2),
    S: String(timeData.milliseconds)
  }
  // 连续相同字母整体匹配：已知占位符替换，未知写法（如 sss）原样保留
  return format.replace(/D+|H+|h+|m+|s+|S+/g, (run) => tokens[run] ?? run)
}

const formatted = computed(() => {
  const text = formatTokens(countdown.current.value, displayFormat.value)
  if (props.format) return text
  return text.replace(/:/g, props.separator)
})

const resolvedAriaLabel = computed(() => props.ariaLabel || formatted.value)

const rootClasses = computed(() => [
  'see-count-down',
  {
    'see-count-down--block': props.block
  }
])

const rootStyle = computed(() => ({
  color: props.textColor,
  fontSize: props.fontSize
}))

const current = countdown.current

const start = () => {
  countdown.start()
  emit('onStart')
}

const pause = () => {
  countdown.pause()
  emit('onPause')
}

const reset = (time?: number) => {
  countdown.reset(typeof time === 'number' ? sanitizeTime(time) : undefined)
  emit('onReset')
}

const finish = () => {
  countdown.finish()
}

onMounted(() => {
  if (props.autoStart) start()
})

defineExpose({
  start,
  pause,
  reset,
  finish
})
</script>

<template>
  <view :class="rootClasses" :style="rootStyle" role="timer" :aria-label="resolvedAriaLabel" :aria-live="ariaLive" aria-atomic="true">
    <slot
      :days="current.days"
      :hours="current.hours"
      :minutes="current.minutes"
      :seconds="current.seconds"
      :milliseconds="current.milliseconds"
      :total="current.total"
      :formatted="formatted"
    >
      {{ formatted }}
    </slot>
  </view>
</template>

<style lang="scss" scoped>
.see-count-down {
  display: inline-flex;
  align-items: center;
  line-height: 1.4;
  font-variant-numeric: tabular-nums;

  &--block {
    display: flex;
    width: 100%;
  }
}
</style>
