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
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/timeline'
import type { TimelineItem } from '@/uni_modules/see-u-ui'

const { t } = useDemoI18n('navbar.seeTimeline', pageMessages)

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
@import '../_demo.scss';

@include demo-page;
@include demo-card;
</style>
