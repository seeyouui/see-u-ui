<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('timeSelect.demo.basic') }}</text>
      <view class="card">
        <see-time-select v-model="time1" :placeholder="t('timeSelect.demo.placeholder')" />
        <text class="hint">{{ t('timeSelect.demo.current') }}: {{ time1 || '-' }}</text>
      </view>

      <text class="title">{{ t('timeSelect.demo.step') }}</text>
      <view class="card">
        <see-time-select v-model="time2" start="08:00" end="12:00" :step="15" :title="t('timeSelect.demo.stepTitle')" />
      </view>

      <text class="title">{{ t('timeSelect.demo.range') }}</text>
      <view class="card">
        <see-time-select
          v-model="time3"
          start="09:00"
          end="18:00"
          :step="30"
          min-time="10:00"
          max-time="16:00"
          is-clearable
          :placeholder="t('timeSelect.demo.placeholder')"
        />
      </view>

      <text class="title">{{ t('timeSelect.demo.disabled') }}</text>
      <view class="card">
        <see-time-select v-model="time4" is-disabled />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeTimeSelect')

const time1 = ref('09:30')
const time2 = ref('')
const time3 = ref('11:00')
const time4 = ref('09:00')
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
  padding: 24rpx;
  border: 1px solid var(--see-border-four-color);
  border-radius: 16rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.hint {
  display: block;
  margin-top: 16rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
