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
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/delivery'

const { t } = useDemoI18n('navbar.seeDelivery', pageMessages)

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
@import '../_demo.scss';

@include demo-full-width-page;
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
