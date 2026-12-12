<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('indicator.demo.dots') }}</text>
      <view class="card">
        <see-indicator v-model="current1" :count="5" />
        <text class="hint">{{ t('indicator.demo.current') }}: {{ current1 }}</text>
      </view>

      <text class="title">{{ t('indicator.demo.lineClick') }}</text>
      <view class="card">
        <see-indicator v-model="current2" :count="4" type="line" is-clickable />
      </view>

      <text class="title">{{ t('indicator.demo.number') }}</text>
      <view class="card">
        <see-indicator v-model="current3" :count="6" type="number" is-clickable active-color="#07c160" />
      </view>

      <text class="title">{{ t('indicator.demo.vertical') }}</text>
      <view class="card card--row">
        <see-indicator v-model="current4" :count="5" direction="vertical" is-clickable />
        <text class="hint">{{ t('indicator.demo.current') }}: {{ current4 }}</text>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeIndicator')

const current1 = ref(0)
const current2 = ref(1)
const current3 = ref(2)
const current4 = ref(0)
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
  align-items: center;
  gap: 16rpx;
  padding: 32rpx;
  border: 1px solid var(--see-border-four-color);
  border-radius: 16rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.card--row {
  flex-direction: row;
  justify-content: center;
}
.hint {
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
