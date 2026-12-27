<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('price.demo.basic') }}</text>
      <view class="demo-card">
        <see-price :price="12800" />
      </view>

      <text class="title">{{ t('price.demo.origin') }}</text>
      <view class="demo-card">
        <see-price :price="99.9" :origin-price="199" />
      </view>

      <text class="title">{{ t('price.demo.usd') }}</text>
      <view class="demo-card">
        <see-price :price="12.5" currency="$" size="large" />
      </view>

      <text class="title">{{ t('price.demo.sizes') }}</text>
      <view class="demo-card row">
        <see-price :price="9.9" size="mini" />
        <see-price :price="9.9" size="small" />
        <see-price :price="9.9" size="default" />
        <see-price :price="9.9" size="large" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/price'

const { t } = useDemoI18n('navbar.seePrice', pageMessages)
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page;
@include demo-card;
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 24rpx;
  align-items: baseline;
}
</style>
