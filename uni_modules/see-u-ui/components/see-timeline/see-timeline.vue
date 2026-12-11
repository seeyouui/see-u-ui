<template>
  <view class="see-timeline" role="list" :aria-label="ariaLabel">
    <view
      v-for="(item, index) in displayItems"
      :key="index"
      class="see-timeline__item"
      :class="{ 'see-timeline__item--last': index === displayItems.length - 1 }"
      role="listitem"
      @tap="handleClick(item, index)"
    >
      <view class="see-timeline__axis">
        <view
          class="see-timeline__dot"
          :class="{ 'see-timeline__dot--hollow': item.isHollow, 'see-timeline__dot--icon': !!item.icon }"
          :style="dotStyle(item)"
        >
          <text v-if="item.icon" class="see-timeline__dot-icon">{{ item.icon }}</text>
        </view>
        <view v-if="index !== displayItems.length - 1" class="see-timeline__line" :style="{ background: lineColor }" />
      </view>

      <view class="see-timeline__body">
        <slot name="item" :item="item" :index="index">
          <view class="see-timeline__head">
            <text v-if="item.title" class="see-timeline__title">{{ item.title }}</text>
            <text v-if="item.time" class="see-timeline__time">{{ item.time }}</text>
          </view>
          <text v-if="item.content" class="see-timeline__content">{{ item.content }}</text>
        </slot>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeTimeline 时间轴
 * @description 垂直时间轴展示事件节点、时间与内容，支持节点色/图标、空心点与倒序
 * @tutorial https://www.seeuui.cn/components/timeline/
 */
import { computed } from 'vue'
import type { SeeTimelineProps, SeeTimelineEmits, TimelineItem } from './type'

defineOptions({ name: 'SeeTimeline' })

const props = withDefaults(defineProps<SeeTimelineProps>(), {
  items: () => [],
  direction: 'vertical',
  activeColor: 'var(--see-primary, #3c9cff)',
  lineColor: 'var(--see-border-color, #ebedf0)',
  isReverse: false,
  ariaLabel: '时间轴'
})

const emit = defineEmits<SeeTimelineEmits>()

const displayItems = computed(() => {
  const list = props.items || []
  return props.isReverse ? [...list].reverse() : list
})

const dotStyle = (item: TimelineItem) => {
  const color = item.color || props.activeColor
  if (item.isHollow) {
    return {
      borderColor: color,
      background: 'transparent'
    }
  }
  return {
    background: color,
    borderColor: color
  }
}

const handleClick = (item: TimelineItem, index: number) => {
  // index in display order
  const originalIndex = props.isReverse ? (props.items?.length || 0) - 1 - index : index
  emit('onClick', item, originalIndex)
}
</script>

<style lang="scss" scoped>
.see-timeline {
  box-sizing: border-box;
  padding: 8rpx 0;
}

.see-timeline__item {
  display: flex;
  align-items: stretch;
  min-height: 80rpx;
}

.see-timeline__axis {
  position: relative;
  width: 40rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.see-timeline__dot {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  border: 4rpx solid transparent;
  box-sizing: border-box;
  margin-top: 10rpx;
  z-index: 1;
  flex-shrink: 0;
}

.see-timeline__dot--hollow {
  background: transparent !important;
  border-width: 4rpx;
}

.see-timeline__dot--icon {
  width: 36rpx;
  height: 36rpx;
  margin-top: 2rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-width: 0;
}

.see-timeline__dot-icon {
  font-size: 22rpx;
  color: var(--see-dark-text, #fff);
  line-height: 1;
}

.see-timeline__line {
  flex: 1;
  width: 2rpx;
  min-height: 24rpx;
  margin: 8rpx 0 0;
}

.see-timeline__body {
  flex: 1;
  padding: 0 0 36rpx 20rpx;
  min-width: 0;
}

.see-timeline__item--last .see-timeline__body {
  padding-bottom: 0;
}

.see-timeline__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 8rpx;
}

.see-timeline__title {
  font-size: 30rpx;
  font-weight: 500;
  color: var(--see-main-color, #323233);
}

.see-timeline__time {
  font-size: 24rpx;
  color: var(--see-tips-color, #969799);
  flex-shrink: 0;
}

.see-timeline__content {
  display: block;
  font-size: 26rpx;
  color: var(--see-content-color, #646566);
  line-height: 1.5;
}
</style>
