<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('payMethod.demo.basic') }}</text>
      <see-pay-method v-model="method" :options="options" />
      <text class="hint">{{ t('payMethod.demo.selected') }}: {{ method }}</text>

      <text class="title">{{ t('payMethod.demo.disabled') }}</text>
      <see-pay-method v-model="method" :options="options" is-disabled :is-title="false" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seePayMethod')

const method = ref<string | number>('wechat')
const options = computed(() => [
  { value: 'wechat', label: t('payMethod.demo.wechat'), icon: '微', tag: t('payMethod.demo.recommend') },
  { value: 'alipay', label: t('payMethod.demo.alipay'), icon: '支' },
  { value: 'balance', label: t('payMethod.demo.balance'), icon: '余', desc: t('payMethod.demo.balanceDesc') },
  { value: 'card', label: t('payMethod.demo.card'), icon: '卡', desc: t('payMethod.demo.cardDesc'), disabled: true }
])
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 0;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.title {
  display: block;
  margin: 28rpx 24rpx 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.hint {
  display: block;
  margin: 12rpx 24rpx 0;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
