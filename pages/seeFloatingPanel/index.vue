<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('floatingPanel.demo.basic') }}</text>
      <view class="hint">{{ t('floatingPanel.demo.content') }}</view>
      <text class="title">{{ t('floatingPanel.demo.anchors') }}</text>
      <view class="hint">{{ t('floatingPanel.demo.height') }}: {{ height }}px</view>
      <text class="title">{{ t('floatingPanel.demo.headOnly') }}</text>
      <view class="hint">is-content-draggable=false</view>

      <see-floating-panel v-model:height="height" :anchors="anchors" :is-content-draggable="contentDraggable">
        <view class="panel-body">
          <view v-for="i in 20" :key="i" class="row">{{ t('floatingPanel.demo.listItem') }} {{ i }}</view>
        </view>
      </see-floating-panel>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeFloatingPanel')

const getWh = () => {
  try {
    return uni.getSystemInfoSync().windowHeight || 667
  } catch {
    return 667
  }
}
const wh = getWh()
const anchors = [120, Math.round(wh * 0.45), Math.round(wh * 0.75)]
const height = ref(anchors[0])
const contentDraggable = ref(true)
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  padding-bottom: 80vh;
  background: var(--see-bg-color);
}
.title {
  display: block;
  margin: 28rpx 0 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.hint {
  font-size: 26rpx;
  color: var(--see-text-color);
  line-height: 1.5;
}
.panel-body {
  padding: 8rpx 24rpx 32rpx;
}
.row {
  padding: 24rpx 0;
  border-bottom: 1px solid var(--see-border-four-color, #ebedf0);
  font-size: 28rpx;
  color: var(--see-text-color);
}
</style>
