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
      <text class="see-barrage__text" :style="{ color: item.color, fontSize: fontSize + 'rpx' }">{{ item.text }}</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeBarrage 弹幕
 * @description 轻量弹幕组件，支持多通道、自定义颜色/速度，可通过 list 或 add() 投放
 * @tutorial https://www.seeuui.cn/components/barrage/
 */
import { computed, onMounted, ref, watch } from 'vue'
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
const rootStyle = computed(() => ({
  height: props.height + 'rpx'
}))

const nextRow = () => {
  const row = rowCursor % Math.max(1, props.rows)
  rowCursor += 1
  return row
}

const pushItem = (item: BarrageItem) => {
  seq += 1
  tracks.value.push({
    ...item,
    key: String(item.id ?? 'b-' + seq + '-' + Date.now()),
    row: nextRow(),
    color: item.color || props.color || 'var(--see-text-color, #323233)',
    speed: item.speed && item.speed > 0 ? item.speed : 1
  })
}

const itemStyle = (item: TrackItem) => {
  const rowHeight = props.height / Math.max(1, props.rows)
  return {
    top: item.row * rowHeight + 'rpx',
    height: rowHeight + 'rpx',
    animationDuration: props.duration / item.speed + 'ms'
  }
}

const handleEnd = (item: TrackItem) => {
  tracks.value = tracks.value.filter((t) => t.key !== item.key)
  emit('onEnd', item)
}

const add = (item: BarrageItem | string) => {
  if (typeof item === 'string') pushItem({ text: item })
  else pushItem(item)
}

/** Append new list items without deep-watching item fields (avoids re-push on text edits). */
let lastListRef: typeof props.list | null = null
let listConsumed = 0
watch(
  () => [props.list, props.list?.length ?? 0] as const,
  ([list, len]) => {
    if (!props.autoPlay || !list) return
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

onMounted(() => {
  // list already handled by watch immediate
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
