<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('pickupCode.demo.pending') }}</text>
      <see-pickup-code
        code="83651209"
        :store-name="t('pickupCode.demo.store')"
        :address="t('pickupCode.demo.address')"
        :expire-text="t('pickupCode.demo.expire')"
      />

      <text class="title">{{ t('pickupCode.demo.used') }}</text>
      <see-pickup-code code="520913" status="used" :group-size="3" :store-name="t('pickupCode.demo.store')" />

      <text class="title">{{ t('pickupCode.demo.expired') }}</text>
      <see-pickup-code code="1024 8877" status="expired" :tip="t('pickupCode.demo.expiredTip')" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/pickupCode'

const { t } = useDemoI18n('navbar.seePickupCode', pageMessages)
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page(12rpx, var(--see-bg-color-secondary, #f7f8fa));
</style>
