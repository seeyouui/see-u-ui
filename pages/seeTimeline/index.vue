<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('timeline.demo.basic') }}</text>
      <view class="demo-card">
        <see-timeline :items="items" @on-click="onClick" />
      </view>

      <text class="title">{{ t('timeline.demo.reverse') }}</text>
      <view class="demo-card">
        <see-timeline :items="items" is-reverse />
      </view>

      <text class="title">{{ t('timeline.demo.custom') }}</text>
      <view class="demo-card">
        <see-timeline :items="customItems" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { TimelineItem } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeTimeline')

const items = computed<TimelineItem[]>(() => [
  { title: t('timeline.demo.order'), time: '10:00', content: t('timeline.demo.orderDesc') },
  { title: t('timeline.demo.pay'), time: '10:05', content: t('timeline.demo.payDesc') },
  { title: t('timeline.demo.ship'), time: '12:30', content: t('timeline.demo.shipDesc') },
  { title: t('timeline.demo.done'), time: '18:20', content: t('timeline.demo.doneDesc') }
])

const customItems = computed<TimelineItem[]>(() => [
  { title: t('timeline.demo.order'), time: '10:00', icon: '1', color: '#07c160' },
  { title: t('timeline.demo.pay'), time: '10:05', isHollow: true, color: '#3c9cff' },
  { title: t('timeline.demo.ship'), time: '12:30', color: '#ff976a' }
])

const onClick = (item: TimelineItem, index: number) => {
  console.log('timeline', index, item.title)
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color);
}
.title {
  display: block;
  margin: 28rpx 0 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.demo-card {
  padding: 24rpx;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
}
</style>
