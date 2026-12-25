<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('storeCard.demo.open') }}</text>
      <see-store-card
        :name="t('storeCard.demo.name1')"
        :address="t('storeCard.demo.addr1')"
        distance="1.2km"
        hours="10:00-22:00"
        phone="021-12345678"
        @on-navigate="last = 'navigate'"
        @on-call="last = 'call'"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('storeCard.demo.rest') }}</text>
      <see-store-card
        :name="t('storeCard.demo.name2')"
        status="rest"
        :address="t('storeCard.demo.addr2')"
        distance="3.5km"
        hours="09:00-21:00"
        :tags="[t('storeCard.demo.pickup'), t('storeCard.demo.parking')]"
      />

      <text class="title">{{ t('storeCard.demo.closed') }}</text>
      <see-store-card :name="t('storeCard.demo.name3')" status="closed" :address="t('storeCard.demo.addr3')" :is-navigable="false" />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeStoreCard')

const last = ref('')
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
