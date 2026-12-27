<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('floatingPanel.demo.basic') }}</text>
      <view class="hint">{{ t('floatingPanel.demo.content') }}</view>

      <text class="title">{{ t('floatingPanel.demo.anchors') }}</text>
      <view class="hint">{{ t('floatingPanel.demo.height') }}: {{ height }}px</view>
      <view class="actions">
        <see-button size="small" @on-click="snap(0)">{{ t('floatingPanel.demo.snapLow') }}</see-button>
        <see-button size="small" type="primary" @on-click="snap(1)">{{ t('floatingPanel.demo.snapMid') }}</see-button>
        <see-button size="small" @on-click="snap(2)">{{ t('floatingPanel.demo.snapHigh') }}</see-button>
      </view>

      <text class="title">{{ t('floatingPanel.demo.headOnly') }}</text>
      <view class="row-line">
        <text class="hint">{{ t('floatingPanel.demo.dragMode') }}: {{ contentDraggable ? 'on' : 'off' }}</text>
        <see-button size="mini" type="primary" @on-click="contentDraggable = !contentDraggable">
          {{ t('floatingPanel.demo.toggleDrag') }}
        </see-button>
      </view>

      <see-floating-panel ref="panelRef" v-model:height="height" :anchors="anchors" :is-content-draggable="contentDraggable">
        <view class="panel-body">
          <view v-for="i in 20" :key="i" class="row">{{ t('floatingPanel.demo.listItem') }} {{ i }}</view>
        </view>
      </see-floating-panel>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/floatingPanel'
import type { SeeFloatingPanelExpose } from '@/uni_modules/see-u-ui/components/see-floating-panel/type'

const { t } = useDemoI18n('navbar.seeFloatingPanel', pageMessages)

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
const panelRef = ref<SeeFloatingPanelExpose | null>(null)

const snap = (index: number) => {
  panelRef.value?.snapTo(index)
}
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
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 16rpx;
}
.row-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 8rpx;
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
