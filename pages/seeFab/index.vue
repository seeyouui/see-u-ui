<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('fab.demo.basic') }}</text>
      <view class="demo-card">
        <text class="hint">右下角「+」为主悬浮按钮</text>
      </view>

      <text class="title">{{ t('fab.demo.text') }}</text>
      <view class="demo-card">
        <text class="hint">{{ t('fab.demo.feedback') }} — 右下偏上</text>
      </view>

      <text class="title">{{ t('fab.demo.type') }} / {{ t('fab.demo.position') }}</text>
      <view class="demo-card">
        <text class="hint">左下 success · 左上 warning square · 右上 disabled</text>
      </view>

      <text class="title">{{ t('fab.demo.size') }}</text>
      <view class="demo-card">
        <text class="hint">small / middle / large · circle / square</text>
      </view>

      <view class="spacer" />
    </view>

    <see-fab icon="+" @on-click="onClick" />
    <see-fab icon="✎" :text="t('fab.demo.feedback')" type="success" :bottom="160" @on-click="onClick" />
    <see-fab position="left-bottom" icon="✓" type="success" @on-click="onClick" />
    <see-fab position="left-top" icon="★" size="small" shape="square" type="warning" @on-click="onClick" />
    <see-fab position="right-top" icon="✕" type="error" :is-disabled="true" />
  </see-config>
</template>

<script lang="ts" setup>
import { useI18n, useNavbarI18n, toast } from '@/uni_modules/see-u-ui'
const { t } = useI18n()
useNavbarI18n('navbar.seeFab')

const onClick = () => {
  toast.success(t('fab.demo.toast'))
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
.hint {
  font-size: 26rpx;
  color: var(--see-text-color);
}
.spacer {
  height: 60vh;
}
</style>
