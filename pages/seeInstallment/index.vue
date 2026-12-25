<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('installment.demo.basic') }}</text>
      <see-installment v-model="periods" :amount="1200" :plans="plans" @on-change="onChange" @on-confirm="last = 'confirm ' + $event" />

      <text class="title">{{ t('installment.demo.rate') }}</text>
      <see-installment :amount="999" :fee-rate="0.02" :plans="ratePlans" />

      <text class="title">{{ t('installment.demo.disabled') }}</text>
      <see-installment :amount="600" :model-value="6" is-disabled />

      <text class="hint">selected: {{ periods }} / last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeInstallment')

const periods = ref(3)
const last = ref('')
const plans = [{ periods: 3 }, { periods: 6, feeRate: 0.045 }, { periods: 12, feeRate: 0.075 }, { periods: 24, feeRate: 0.12, label: '低月供' }]
const ratePlans = [{ periods: 3 }, { periods: 6 }, { periods: 12 }]

const onChange = (value: number) => {
  last.value = 'change ' + value
}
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
