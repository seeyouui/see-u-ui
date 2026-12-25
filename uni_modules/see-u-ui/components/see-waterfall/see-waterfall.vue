<template>
  <view class="see-waterfall">
    <view class="see-waterfall__columns" :style="columnsStyle">
      <view v-for="(column, colIndex) in columnData" :key="colIndex" class="see-waterfall__column" :style="columnStyle">
        <view
          v-for="entry in column"
          :key="entry.item.id ?? entry.index"
          class="see-waterfall__item"
          @click="emit('onClick', entry.item, entry.index)"
        >
          <slot name="item" :item="entry.item" :index="entry.index">
            <image v-if="entry.item.image" :src="entry.item.image" class="see-waterfall__image" mode="widthFix" :style="imageStyle(entry.item)" />
            <text v-if="entry.item.title" class="see-waterfall__title">{{ entry.item.title }}</text>
          </slot>
        </view>
      </view>
    </view>

    <!-- 加载更多 -->
    <view v-if="props.hasMore" class="see-waterfall__footer">
      <slot name="footer">
        <see-loading-icon size="40rpx" />
      </slot>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeWaterfall 瀑布流
 * @description 瀑布流/砌体布局；支持 index 轮询与 shortest 最短列分列。
 * @tutorial https://www.seeuui.cn/components/waterfall/
 * @property {Array} list 瀑布流数据
 * @property {Number} columns 列数
 * @property {String} gap 列间距
 * @property {Boolean} hasMore 是否显示加载更多
 * @event {Function} onLoadMore 加载更多时触发（当 footer 进入视口时）
 * @event {Function} onClick 点击项时触发
 */
import { computed, onMounted, onUnmounted, nextTick, watch, getCurrentInstance } from 'vue'
import SeeLoadingIcon from '../see-loading-icon/see-loading-icon.vue'
import type { SeeWaterfallProps, SeeWaterfallEmits, WaterfallItem } from './type'

defineOptions({ name: 'SeeWaterfall' })

const props = withDefaults(defineProps<SeeWaterfallProps>(), {
  list: () => [],
  columns: 2,
  gap: '16rpx',
  hasMore: false,
  distribute: 'index',
  estimateHeight: 200
})

const emit = defineEmits<SeeWaterfallEmits>()

let observer: ReturnType<typeof uni.createIntersectionObserver> | null = null
const instance = getCurrentInstance()
// 每次清理或重建都会递增，用于丢弃过期的 nextTick 回调与已断开 observer 的回调
let observerSeq = 0
let isUnmounted = false
// 加载中标志，用于防抖，避免 footer 持续可见时重复触发 onLoadMore
let loading = false

interface ColumnEntry {
  item: WaterfallItem
  index: number
}

// 列数归一化为正整数：小数向下取整，非法值（NaN / Infinity / 非数字）回退为默认 2 列，小于 1 时按 1 列
const colCount = computed(() => {
  const n = Math.floor(Number(props.columns))
  if (!Number.isFinite(n)) return 2
  return Math.max(1, n)
})

const imageStyle = (item: WaterfallItem) => {
  if (typeof item.height === 'number' && item.height > 0) {
    return { height: item.height + 'rpx' }
  }
  return {}
}

// 将数据按列分配：index 轮询（默认）或 shortest 最短列
const columnData = computed(() => {
  const cols: ColumnEntry[][] = Array.from({ length: colCount.value }, () => [])
  const list = Array.isArray(props.list) ? props.list : []

  if (props.distribute === 'shortest') {
    const heights = Array.from({ length: colCount.value }, () => 0)
    list.forEach((item, index) => {
      let minCol = 0
      for (let c = 1; c < colCount.value; c++) {
        if (heights[c] < heights[minCol]) minCol = c
      }
      cols[minCol].push({ item, index })
      const h = typeof item.height === 'number' && item.height > 0 ? item.height : props.estimateHeight
      heights[minCol] += h
    })
  } else {
    list.forEach((item, index) => {
      cols[index % colCount.value].push({ item, index })
    })
  }

  return cols
})

const columnsStyle = computed(() => ({
  display: 'flex',
  flexDirection: 'row' as const,
  gap: props.gap,
  alignItems: 'flex-start'
}))

const columnStyle = computed(() => ({
  flex: 1,
  display: 'flex',
  flexDirection: 'column' as const,
  gap: props.gap
}))

// 使用 IntersectionObserver 监测 footer 是否进入视口，触发 onLoadMore
const setupIntersectionObserver = () => {
  // 先断开旧的，避免重复 observe
  cleanupIntersectionObserver()
  if (!props.hasMore || !instance || isUnmounted) return

  const seq = observerSeq
  nextTick(() => {
    // 等待渲染期间组件已卸载、hasMore 变为 false，或已有更新的重建/清理：不要再创建 observer
    if (isUnmounted || seq !== observerSeq || !props.hasMore || !instance.proxy) return
    let created: ReturnType<typeof uni.createIntersectionObserver> | null = null
    try {
      created = uni.createIntersectionObserver(instance.proxy, {
        thresholds: [0.1]
      })
      if (!created) return
      created.relativeToViewport({ bottom: 100 })
      created.observe('.see-waterfall__footer', (res) => {
        // 忽略卸载后或已被替换/断开的 observer 的回调
        if (isUnmounted || seq !== observerSeq || observer !== created || !props.hasMore) return
        // 用 loading 标志防抖：命中后不断开 observer，仅在非加载中时触发一次
        if ((res?.intersectionRatio ?? 0) > 0 && !loading) {
          loading = true
          emit('onLoadMore')
        }
      })
    } catch {
      // 平台不支持或创建失败时不抛出异常，仍可通过 resetLoading 由外部驱动加载
      try {
        created?.disconnect()
      } catch {
        // ignore
      }
      created = null
    }
    observer = created
  })
}

// 监听 hasMore 变化：为 true 时（重新）建立观察，为 false 时断开
watch(
  () => props.hasMore,
  (val) => {
    if (val) {
      setupIntersectionObserver()
    } else {
      cleanupIntersectionObserver()
    }
  }
)

// 数据或列变化视为本次加载完成：重置 loading 标志并重新观察，使持续下拉可连续加载
watch(
  () => [Array.isArray(props.list) ? props.list.length : 0, props.columns, props.distribute],
  () => {
    loading = false
    if (props.hasMore) {
      setupIntersectionObserver()
    }
  }
)

const resetLoading = () => {
  if (isUnmounted) return
  loading = false
  if (props.hasMore) {
    setupIntersectionObserver()
  }
}

defineExpose({ resetLoading })

const cleanupIntersectionObserver = () => {
  observerSeq++
  if (observer) {
    observer.disconnect()
    observer = null
  }
}

onMounted(() => {
  setupIntersectionObserver()
})

onUnmounted(() => {
  isUnmounted = true
  cleanupIntersectionObserver()
})
</script>

<style lang="scss" scoped>
.see-waterfall {
  width: 100%;
  box-sizing: border-box;

  &__column {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  &__item {
    display: flex;
    flex-direction: column;
    border-radius: 12rpx;
    overflow: hidden;
    background-color: var(--see-info);
  }

  &__image {
    width: 100%;
    display: block;
  }

  &__title {
    padding: 12rpx 16rpx;
    font-size: 24rpx;
    color: var(--see-main-color);
  }

  &__footer {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 30rpx 0;
  }
}
</style>
