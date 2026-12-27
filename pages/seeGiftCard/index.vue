<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('giftCard.demo.available') }}</text>
      <see-gift-card
        :title="t('giftCard.demo.title')"
        card-no="6228000012345678"
        :balance="200"
        :face-value="500"
        :expire-text="t('giftCard.demo.expire')"
        @on-use="last = 'use'"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('giftCard.demo.used') }}</text>
      <see-gift-card theme="blue" card-no="6228000011112222" :balance="0" status="used" />

      <text class="title">{{ t('giftCard.demo.expired') }}</text>
      <see-gift-card theme="dark" card-no="6228000087654321" :balance="50" status="expired" :is-masked="false" />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/giftCard'

const { t } = useDemoI18n('navbar.seeGiftCard', pageMessages)

const last = ref('')
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-card-list($with-gap: false);
</style>
