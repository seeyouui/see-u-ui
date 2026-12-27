<template>
  <see-config>
    <text class="title">{{ t('sticky.demo.basic') }}</text>
    <view class="demo-content">
      <view class="hint-box">
        <text>{{ t('sticky.demo.scrollHint') }}</text>
      </view>
      <see-sticky>
        <view class="bar bar--primary">
          <text class="bar-text">{{ t('sticky.demo.stickyContent') }}</text>
        </view>
      </see-sticky>
      <view class="long">
        <text>{{ t('sticky.demo.longContent') }}</text>
      </view>
    </view>

    <text class="title">{{ t('sticky.demo.customOffset') }}</text>
    <view class="demo-content">
      <view class="hint-box">
        <text>{{ t('sticky.demo.offsetHint') }}</text>
      </view>
      <see-sticky :offset-top="100">
        <view class="bar bar--success">
          <text class="bar-text">{{ t('sticky.demo.offsetValue') }}</text>
        </view>
      </see-sticky>
      <view class="long">
        <text>{{ t('sticky.demo.longContent') }}</text>
      </view>
    </view>

    <text class="title">{{ t('sticky.demo.scrollView') }}</text>
    <view class="demo-content">
      <text class="sub">{{ t('sticky.demo.scrollViewHint') }}</text>
      <scroll-view class="scroller" scroll-y :show-scrollbar="false" @scroll="onScrollViewScroll">
        <view id="sticky-scroll-box" class="scroll-box">
          <view class="hint-box">
            <text>scroll-view</text>
          </view>
          <see-sticky ref="stickyRef" container="#sticky-scroll-box" :scroll-top="svTop" :offset-top="0">
            <view class="bar bar--warning">
              <text class="bar-text">{{ t('sticky.demo.stickyContent') }}</text>
            </view>
          </see-sticky>
          <view class="long">
            <text>{{ t('sticky.demo.longContent') }}</text>
          </view>
        </view>
      </scroll-view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/sticky'

const { t } = useDemoI18n('navbar.seeSticky', pageMessages)

const svTop = ref(0)
const stickyRef = ref<{ check: (n?: number) => void } | null>(null)

const onScrollViewScroll = (e: { detail?: { scrollTop?: number } }) => {
  const top = e.detail?.scrollTop ?? 0
  svTop.value = top
  stickyRef.value?.check(top)
}
</script>

<style lang="scss" scoped>
.title {
  display: block;
  padding: 20rpx 30rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.sub {
  display: block;
  margin-bottom: 12rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
.demo-content {
  padding: 0 30rpx 30rpx;
}
.hint-box {
  height: 160rpx;
  background: var(--see-info);
  display: flex;
  align-items: center;
  justify-content: center;
}
.bar {
  padding: 20rpx;
}
.bar--primary {
  background: var(--see-primary);
}
.bar--success {
  background: var(--see-success);
}
.bar--warning {
  background: var(--see-warning);
}
.bar-text {
  color: var(--see-text);
}
.long {
  height: 800rpx;
  padding: 20rpx;
}
.scroller {
  height: 420rpx;
  border-radius: 12rpx;
  border: 1px solid var(--see-border-color, #eee);
}
.scroll-box {
  min-height: 900rpx;
  padding-bottom: 40rpx;
}
</style>
