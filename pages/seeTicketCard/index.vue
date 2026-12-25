<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('ticketCard.demo.basic') }}</text>
      <see-ticket-card
        title="星际穿越 重映"
        subtitle="IMAX 3D · 国语"
        time="2026-12-31 19:30"
        venue="万达影城 3 号厅"
        seat="6 排 8 座"
        code="TK20261231001"
        @on-action="last = 'action'"
        @on-copy="last = 'copy:' + $event"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('ticketCard.demo.states') }}</text>
      <see-ticket-card title="城市音乐节" subtitle="单日票" time="2026-10-01 14:00" status="used" code="MF88001234" />
      <view class="gap" />
      <see-ticket-card title="海洋馆门票" status="expired" code="AQ55667788" />
      <view class="gap" />
      <see-ticket-card title="话剧《雷雨》" status="refunded" code="TH11223344" />

      <text class="title">{{ t('ticketCard.demo.theme') }}</text>
      <see-ticket-card title="滑雪场日场票" time="2026-12-25 09:00" seat="A 区" code="SK99887766" theme="orange" />
      <view class="gap" />
      <see-ticket-card title="演唱会 VIP" time="2027-01-01 20:00" seat="内场 1 排 1 座" code="VIP00000001" theme="dark" />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeTicketCard')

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
.gap {
  height: 16rpx;
}
.hint {
  display: block;
  margin-top: 24rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
