<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('slideVerify.demo.basic') }}</text>
      <view class="card">
        <see-slide-verify ref="verifyRef" v-model="verified1" />
        <text class="hint">{{ t('slideVerify.demo.status') }}: {{ verified1 ? 'OK' : 'Pending' }}</text>
        <see-button size="small" @click="verifyRef?.reset()">{{ t('slideVerify.demo.reset') }}</see-button>
      </view>

      <text class="title">{{ t('slideVerify.demo.custom') }}</text>
      <view class="card">
        <see-slide-verify v-model="verified2" text="拖动滑块解锁" success-text="已解锁" active-bg="#7232dd" success-bg="#07c160" :radius="22" />
      </view>

      <text class="title">{{ t('slideVerify.demo.disabled') }}</text>
      <view class="card">
        <see-slide-verify :model-value="false" is-disabled />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { SeeSlideVerifyExpose } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeSlideVerify')

const verifyRef = ref<SeeSlideVerifyExpose | null>(null)
const verified1 = ref(false)
const verified2 = ref(false)
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color);
}
.title {
  display: block;
  margin: 28rpx 0 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.card {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 24rpx;
  border: 1px solid var(--see-border-four-color);
  border-radius: 16rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.hint {
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
