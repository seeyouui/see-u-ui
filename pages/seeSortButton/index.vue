<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('sortButton.demo.basic') }}</text>
      <view class="demo-card row">
        <see-sort-button v-model="price" :title="t('sortButton.demo.price')" @on-change="onChange" />
        <see-sort-button v-model="sales" :title="t('sortButton.demo.sales')" />
      </view>
      <text class="hint">{{ t('sortButton.demo.current') }}{{ price || '-' }}</text>

      <text class="title">{{ t('sortButton.demo.noReset') }}</text>
      <view class="demo-card">
        <see-sort-button v-model="salesLocked" :title="t('sortButton.demo.sales')" :is-allow-reset="false" />
      </view>

      <text class="title">{{ t('sortButton.demo.disabled') }}</text>
      <view class="demo-card">
        <see-sort-button model-value="asc" :title="t('sortButton.demo.time')" is-disabled />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
const { t } = useI18n()
useNavbarI18n('navbar.seeSortButton')

const price = ref<'' | 'asc' | 'desc'>('')
const sales = ref<'' | 'asc' | 'desc'>('')
const salesLocked = ref<'' | 'asc' | 'desc'>('asc')

const onChange = (v: '' | 'asc' | 'desc') => {
  console.log('sort', v)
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
.row {
  display: flex;
  gap: 48rpx;
  align-items: center;
}
.hint {
  display: block;
  margin-top: 12rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
