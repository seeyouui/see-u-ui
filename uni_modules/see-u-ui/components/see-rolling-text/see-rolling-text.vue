<template>
  <view class="see-rolling-text" :style="rootStyle" role="text" :aria-label="String(text)">
    <view v-for="(col, index) in columns" :key="index" class="see-rolling-text__item" :style="itemStyle">
      <view class="see-rolling-text__column" :style="columnStyle(index)">
        <text v-for="(ch, i) in col.chars" :key="i" class="see-rolling-text__char" :style="charStyle">{{ ch }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeRollingText 翻滚文本
 * @description 数字/字符翻滚动画，适合金额、统计、抽奖等场景
 * @tutorial https://www.seeuui.cn/components/rolling-text/
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { SeeRollingTextProps, SeeRollingTextEmits } from './type'

defineOptions({ name: 'SeeRollingText' })

const props = withDefaults(defineProps<SeeRollingTextProps>(), {
  text: '',
  startText: '',
  duration: 1000,
  direction: 'up',
  stopOrder: 'ltr',
  height: 40,
  autoStart: true,
  color: '',
  fontSize: 40,
  fontWeight: 600
})

const emit = defineEmits<SeeRollingTextEmits>()

const DIGITS = '0123456789'
const playing = ref(false)
const offsets = ref<number[]>([])
let startTimer: ReturnType<typeof setTimeout> | null = null
let finishTimer: ReturnType<typeof setTimeout> | null = null
let isUnmounted = false

const pad = (value: string | number, len: number) => {
  const s = String(value ?? '')
  if (s.length >= len) return s.slice(-len)
  return s.padStart(len, '0')
}

const target = computed(() => String(props.text ?? ''))
const start = computed(() => {
  const t = target.value
  const s = String(props.startText ?? '')
  if (!s) return ''.padStart(t.length, '0')
  return pad(s, t.length)
})

const columns = computed(() => {
  const t = target.value
  const s = start.value
  return t.split('').map((ch, index) => {
    const from = s[index] || '0'
    const isDigit = DIGITS.includes(ch) && DIGITS.includes(from)
    if (!isDigit) {
      return { chars: [from, ch], isDigit: false, from, to: ch }
    }
    const chars: string[] = []
    let cur = Number(from)
    const end = Number(ch)
    chars.push(String(cur))
    // build a path of at least 10 steps for visual rolling
    for (let i = 0; i < 12; i++) {
      cur = (cur + (props.direction === 'up' ? 1 : 9)) % 10
      chars.push(String(cur))
      if (cur === end && i >= 3) break
    }
    if (chars[chars.length - 1] !== ch) chars.push(ch)
    return { chars, isDigit: true, from, to: ch }
  })
})

const rootStyle = computed(() => ({
  color: props.color || 'var(--see-text-color, #323233)',
  fontSize: props.fontSize + 'rpx',
  fontWeight: String(props.fontWeight)
}))

const itemStyle = computed(() => ({
  height: props.height + 'rpx'
}))

const charStyle = computed(() => ({
  height: props.height + 'rpx',
  lineHeight: props.height + 'rpx',
  fontSize: props.fontSize + 'rpx',
  fontWeight: String(props.fontWeight)
}))

const columnStyle = (index: number) => {
  const offset = offsets.value[index] || 0
  const delay =
    props.stopOrder === 'rtl'
      ? ((columns.value.length - 1 - index) * props.duration) / Math.max(columns.value.length, 1)
      : (index * props.duration) / Math.max(columns.value.length, 1)
  return {
    transform: 'translateY(' + offset + 'rpx)',
    transitionDuration: playing.value ? props.duration + 'ms' : '0ms',
    transitionDelay: playing.value ? delay + 'ms' : '0ms'
  }
}

const resetOffsets = () => {
  offsets.value = columns.value.map(() => 0)
}

const clearTimers = () => {
  if (startTimer) {
    clearTimeout(startTimer)
    startTimer = null
  }
  if (finishTimer) {
    clearTimeout(finishTimer)
    finishTimer = null
  }
}

const startAnimation = () => {
  if (isUnmounted) return
  clearTimers()
  resetOffsets()
  playing.value = false
  // next frame start
  startTimer = setTimeout(() => {
    startTimer = null
    if (isUnmounted) return
    playing.value = true
    offsets.value = columns.value.map((col) => -((col.chars.length - 1) * props.height))
    const totalDelay = props.duration + props.duration
    finishTimer = setTimeout(() => {
      finishTimer = null
      if (isUnmounted) return
      emit('onFinish')
    }, totalDelay)
  }, 30)
}

watch(
  () => [props.text, props.startText, props.direction],
  () => {
    if (props.autoStart) startAnimation()
    else {
      clearTimers()
      resetOffsets()
    }
  }
)

onMounted(() => {
  if (props.autoStart) startAnimation()
  else resetOffsets()
})

onBeforeUnmount(() => {
  isUnmounted = true
  clearTimers()
})

defineExpose({ start: startAnimation })
</script>

<style lang="scss" scoped>
.see-rolling-text {
  display: inline-flex;
  align-items: center;
  overflow: hidden;
}

.see-rolling-text__item {
  overflow: hidden;
  display: inline-flex;
}

.see-rolling-text__column {
  display: flex;
  flex-direction: column;
  transition-property: transform;
  transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
}

.see-rolling-text__char {
  display: block;
  text-align: center;
  min-width: 0.6em;
}
</style>
