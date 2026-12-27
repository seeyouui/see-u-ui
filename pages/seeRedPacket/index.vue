<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('redPacket.demo.basic') }}</text>
      <see-red-packet sender="SeeYouUI" expire-text="2026-12-31 前有效" @on-open="last = 'open'" @on-click="last = 'click'" />

      <text class="title">{{ t('redPacket.demo.opened') }}</text>
      <see-red-packet status="opened" :amount="8.88" theme="gold" sender="小明" />

      <text class="title">{{ t('redPacket.demo.states') }}</text>
      <see-red-packet status="expired" sender="活动中心" />
      <view class="gap" />
      <see-red-packet status="empty" sender="好友群" />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/redPacket'

const { t } = useDemoI18n('navbar.seeRedPacket', pageMessages)

const last = ref('')
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-card-list;
</style>
