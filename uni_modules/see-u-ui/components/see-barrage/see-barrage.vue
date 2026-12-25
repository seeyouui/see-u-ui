<template>
  <view class="see-barrage" :style="rootStyle" role="marquee" :aria-label="resolvedAriaLabel" :aria-live="'off'">
    <view
      v-for="item in tracks"
      :key="item.key"
      class="see-barrage__item"
      :class="{ 'see-barrage__item--paused': isPaused }"
      :style="itemStyle(item)"
      @animationend="handleEnd(item)"
    >
      <text class="see-barrage__text" :style="{ color: item.color, fontSize: safeFontSize + 'rpx' }">{{ item.text }}</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeBarrage 弹幕
 * @description 轻量弹幕组件，支持多通道、自定义颜色/速度，可通过 list 或 add() 投放
 * @tutorial https://www.seeuui.cn/components/barrage/
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { SeeBarrageProps, SeeBarrageEmits, BarrageItem } from './type'

defineOptions({ name: 'SeeBarrage' })

const props = withDefaults(defineProps<SeeBarrageProps>(), {
  list: () => [],
  rows: 4,
  height: 240,
  duration: 8000,
  autoPlay: true,
  isPaused: false,
  fontSize: 28,
  color: '',
  ariaLabel: ''
})

const emit = defineEmits<SeeBarrageEmits>()

type TrackItem = BarrageItem & {
  key: string
  row: number
  color: string
  speed: number
}

const tracks = ref<TrackItem[]>([])
let seq = 0
let rowCursor = 0

const resolvedAriaLabel = computed(() => props.ariaLabel || '弹幕')

/** 将数值规范为有限正数，否则回退默认值 */
const positiveOr = (value: unknown, fallback: number) => {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value
  return typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : fallback
}

/** 通道数：非有限或小于 1 时回退 4，小数向下取整 */
const safeRows = computed(() => Math.max(1, Math.floor(positiveOr(props.rows, 4))))
/** 容器高度：非有限或非正数时回退 240 */
const safeHeight = computed(() => positiveOr(props.height, 240))
/** 基础时长：非有限或非正数时回退 8000，避免 0ms 动画不触发 animationend 导致弹幕残留 */
const safeDuration = computed(() => positiveOr(props.duration, 8000))
const safeFontSize = computed(() => positiveOr(props.fontSize, 28))

const rootStyle = computed(() => ({
  height: safeHeight.value + 'rpx'
}))

const nextRow = () => {
  const row = rowCursor % safeRows.value
  rowCursor += 1
  return row
}

let disposed = false

const pushItem = (item: BarrageItem | string) => {
  if (disposed) return
  // 字符串按文案处理；null / undefined / 其他非对象条目忽略，避免读取 id 时抛错
  const source: BarrageItem | null = typeof item === 'string' ? { text: item } : item && typeof item === 'object' ? item : null
  if (!source) return
  seq += 1
  tracks.value.push({
    ...source,
    // 始终附加自增序号，重复 id 也不会产生重复 key
    key: 'b-' + seq + (source.id !== undefined && source.id !== null ? '-' + String(source.id) : ''),
    text: source.text == null ? '' : String(source.text),
    row: nextRow(),
    color: source.color || props.color || 'var(--see-text-color, #323233)',
    speed: positiveOr(source.speed, 1)
  })
}

const itemStyle = (item: TrackItem) => {
  const rowHeight = safeHeight.value / safeRows.value
  return {
    top: item.row * rowHeight + 'rpx',
    height: rowHeight + 'rpx',
    animationDuration: safeDuration.value / item.speed + 'ms'
  }
}

const handleEnd = (item: TrackItem) => {
  if (disposed) return
  tracks.value = tracks.value.filter((t) => t.key !== item.key)
  emit('onEnd', item)
}

const add = (item: BarrageItem | string) => {
  pushItem(item)
}

/** Append new list items without deep-watching item fields (avoids re-push on text edits). */
let lastListRef: typeof props.list | null = null
let listConsumed = 0
watch(
  () => [props.list, props.list?.length ?? 0] as const,
  ([list, len]) => {
    if (!props.autoPlay || !Array.isArray(list)) return
    if (list !== lastListRef) {
      lastListRef = list
      listConsumed = 0
    }
    for (; listConsumed < len; listConsumed++) {
      pushItem(list[listConsumed] as any)
    }
  },
  { immediate: true }
)

// autoPlay 由 false 变为 true 时补投尚未消费的 list 条目
watch(
  () => props.autoPlay,
  (value) => {
    if (!value) return
    const list = props.list
    if (!Array.isArray(list)) return
    if (list !== lastListRef) {
      lastListRef = list
      listConsumed = 0
    }
    for (; listConsumed < list.length; listConsumed++) {
      pushItem(list[listConsumed] as any)
    }
  }
)

onMounted(() => {
  // list already handled by watch immediate
})

onBeforeUnmount(() => {
  // 卸载后忽略迟到的 animationend / add 调用，并释放轨道引用
  disposed = true
  tracks.value = []
})

defineExpose({ add })
</script>

<style lang="scss" scoped>
.see-barrage {
  position: relative;
  width: 100%;
  overflow: hidden;
  pointer-events: none;
}

.see-barrage__item {
  position: absolute;
  left: 0;
  display: flex;
  align-items: center;
  white-space: nowrap;
  transform: translateX(100%);
  animation-name: see-barrage-move;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.see-barrage__item--paused {
  animation-play-state: paused;
}

.see-barrage__text {
  padding: 0 12rpx;
  line-height: 1.2;
}

@keyframes see-barrage-move {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(-100%);
  }
}
</style>
