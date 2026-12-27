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
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/payMethod'

const { t } = useDemoI18n('navbar.seePayMethod', pageMessages)

const method = ref<string | number>('wechat')
const options = computed(() => [
  { value: 'wechat', label: t('payMethod.demo.wechat'), icon: '微', tag: t('payMethod.demo.recommend') },
  { value: 'alipay', label: t('payMethod.demo.alipay'), icon: '支' },
  { value: 'balance', label: t('payMethod.demo.balance'), icon: '余', desc: t('payMethod.demo.balanceDesc') },
  { value: 'card', label: t('payMethod.demo.card'), icon: '卡', desc: t('payMethod.demo.cardDesc'), disabled: true }
])
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-full-width-page;
.hint {
  display: block;
  margin: 12rpx 24rpx 0;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
