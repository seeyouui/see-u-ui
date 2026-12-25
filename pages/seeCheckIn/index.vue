<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('checkIn.demo.pending') }}</text>
      <see-check-in :streak="2" :days="pendingDays" :tip="t('checkIn.demo.tip')" @on-check-in="onCheckIn" />

      <text class="title">{{ t('checkIn.demo.done') }}</text>
      <see-check-in :streak="3" :days="doneDays" is-checked-today />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeCheckIn')

const last = ref('')
const onCheckIn = () => {
  last.value = 'checkIn'
}

const labels = computed(() => ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((key) => t('checkIn.demo.' + key)))

const pendingDays = computed(() =>
  labels.value.map((label, index) => ({
    label,
    isChecked: index < 2,
    isToday: index === 2,
    reward: index >= 2 ? '+' + (index + 1) : ''
  }))
)

const doneDays = computed(() =>
  labels.value.map((label, index) => ({
    label,
    isChecked: index < 3,
    isToday: index === 2,
    reward: index >= 3 ? '+' + (index + 1) : ''
  }))
)
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.title {
  display: block;
  margin: 28rpx 0 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.hint {
  display: block;
  margin-top: 24rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
