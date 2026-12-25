<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('delivery.demo.basic') }}</text>
      <see-delivery v-model="delivery" :options="options" />
      <text class="hint">{{ t('delivery.demo.selected') }}: {{ delivery }}</text>

      <text class="title">{{ t('delivery.demo.disabled') }}</text>
      <see-delivery v-model="delivery2" :options="optionsWithDisabled" :is-title="false" />
      <view class="gap" />
      <see-delivery model-value="express" :options="options" is-disabled :is-title="false" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeDelivery')

const delivery = ref<string | number>('express')
const delivery2 = ref<string | number>('city')

const options = computed(() => [
  { value: 'express', label: t('delivery.demo.express'), desc: t('delivery.demo.expressDesc'), fee: 8 },
  { value: 'city', label: t('delivery.demo.city'), desc: t('delivery.demo.cityDesc'), fee: 5 },
  { value: 'pickup', label: t('delivery.demo.pickup'), desc: t('delivery.demo.pickupDesc'), fee: 0 }
])

const optionsWithDisabled = computed(() => [...options.value, { value: 'cold', label: t('delivery.demo.cold'), fee: 20, disabled: true }])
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
.gap {
  height: 24rpx;
}
</style>
