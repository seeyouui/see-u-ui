<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('tour.demo.basic') }}</text>
      <text class="tip">{{ t('tour.demo.scrollTip') }}</text>
      <see-button type="primary" @on-click="show = true">{{ t('tour.demo.start') }}</see-button>

      <view id="tour-step-1" class="card">{{ t('tour.demo.step1Title') }}</view>

      <view class="spacer" />

      <view id="tour-step-2" class="card card--accent">{{ t('tour.demo.step2Title') }}</view>

      <view class="spacer spacer--lg" />

      <view id="tour-step-3" class="card">{{ t('tour.demo.step3Title') }}</view>

      <see-tour
        v-model="show"
        v-model:current="current"
        :steps="steps"
        :is-scroll-into-view="true"
        missing-strategy="center"
        :prev-text="t('tour.demo.prev')"
        :next-text="t('tour.demo.next')"
        :skip-text="t('tour.demo.skip')"
        :finish-text="t('tour.demo.finish')"
      />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/tour'

const { t } = useDemoI18n('navbar.seeTour', pageMessages)

const show = ref(false)
const current = ref(0)
const steps = computed(() => [
  { element: '#tour-step-1', content: t('tour.demo.step1'), placement: 'bottom' as const },
  { element: '#tour-step-2', content: t('tour.demo.step2'), placement: 'bottom' as const },
  { element: '#tour-step-3', content: t('tour.demo.step3'), placement: 'top' as const }
])
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  padding-bottom: 120rpx;
  background: var(--see-bg-color);
}
.title {
  display: block;
  margin: 12rpx 0 8rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.tip {
  display: block;
  margin-bottom: 24rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
  line-height: 1.4;
}
.card {
  margin-top: 32rpx;
  padding: 32rpx;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
  font-size: 30rpx;
  color: var(--see-text-color);
}
.card--accent {
  border: 2rpx solid var(--see-primary, #3c9cff);
}
.spacer {
  height: 70vh;
}
.spacer--lg {
  height: 50vh;
}
</style>
