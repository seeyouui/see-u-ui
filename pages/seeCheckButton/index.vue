<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('checkButton.demo.single') }}</text>
      <view class="card">
        <see-check-button v-model="single" :options="sizeOptions" is-round />
        <text class="hint">{{ t('checkButton.demo.value') }}: {{ single ?? '-' }}</text>
      </view>

      <text class="title">{{ t('checkButton.demo.multiple') }}</text>
      <view class="card">
        <see-check-button v-model="multi" :options="tagOptions" is-multiple :max="3" />
        <text class="hint">{{ t('checkButton.demo.value') }}: {{ multi.join(' / ') || '-' }}</text>
      </view>

      <text class="title">{{ t('checkButton.demo.block') }}</text>
      <view class="card">
        <see-check-button v-model="blockVal" :options="shipOptions" is-block />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { CheckButtonOption } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeCheckButton')

const single = ref<string | number | undefined>('m')
const multi = ref<Array<string | number>>(['vue'])
const blockVal = ref<string | number | undefined>('express')

const sizeOptions: CheckButtonOption[] = [
  { value: 's', label: 'S' },
  { value: 'm', label: 'M' },
  { value: 'l', label: 'L' },
  { value: 'xl', label: 'XL', isDisabled: true }
]

const tagOptions: CheckButtonOption[] = [
  { value: 'vue', label: 'Vue' },
  { value: 'ts', label: 'TypeScript' },
  { value: 'uni', label: 'uni-app' },
  { value: 'vite', label: 'Vite' },
  { value: 'scss', label: 'SCSS' }
]

const shipOptions: CheckButtonOption[] = [
  { value: 'express', label: '快递' },
  { value: 'same-day', label: '当日达' },
  { value: 'pickup', label: '自提' }
]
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
