<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('avatar.demo.basic') }}</text>
      <view class="row">
        <see-avatar src="https://www.seeuui.cn/logo.png" @on-click="onClick" />
        <see-avatar src="https://www.seeuui.cn/favicon.ico" />
        <see-avatar src="https://invalid.seeuui.cn/missing.png" text="See" />
      </view>
      <text v-if="clicked" class="hint">{{ t('avatar.demo.clicked') }}</text>

      <text class="title">{{ t('avatar.demo.size') }}</text>
      <view class="row">
        <see-avatar src="https://www.seeuui.cn/logo.png" size="mini" />
        <see-avatar src="https://www.seeuui.cn/logo.png" size="small" />
        <see-avatar src="https://www.seeuui.cn/logo.png" size="normal" />
        <see-avatar src="https://www.seeuui.cn/logo.png" size="large" />
        <see-avatar src="https://www.seeuui.cn/logo.png" :size="160" />
      </view>

      <text class="title">{{ t('avatar.demo.shape') }}</text>
      <view class="row">
        <see-avatar src="https://www.seeuui.cn/logo.png" shape="circle" />
        <see-avatar src="https://www.seeuui.cn/logo.png" shape="round" />
        <see-avatar src="https://www.seeuui.cn/logo.png" shape="square" />
      </view>

      <text class="title">{{ t('avatar.demo.text') }}</text>
      <view class="row">
        <see-avatar text="张三" bg-color="#07c160" />
        <see-avatar text="AB" size="large" bg-color="#ff976a" />
        <see-avatar text="SeeYouUI" :size="96" bg-color="#7232dd" />
      </view>

      <text class="title">{{ t('avatar.demo.icon') }}</text>
      <view class="row">
        <see-avatar />
        <see-avatar icon="★" bg-color="#ee0a24" />
        <see-avatar icon="♥" size="large" bg-color="#1989fa" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeAvatar')

const clicked = ref(false)
const onClick = () => {
  clicked.value = true
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 0 80rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
  box-sizing: border-box;
}
.title {
  display: block;
  margin: 24rpx 24rpx 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 24rpx;
  margin: 0 24rpx;
  padding: 24rpx;
  background: var(--see-bg-color, #fff);
  border-radius: 16rpx;
}
.hint {
  display: block;
  margin: 12rpx 24rpx 0;
  font-size: 24rpx;
  color: var(--see-text-color);
}
</style>
