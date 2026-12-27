<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('flightCard.demo.basic') }}</text>
      <see-flight-card
        airline="东方航空"
        flight-no="MU5101"
        date-text="2026-12-25 周五"
        from-code="SHA"
        from-city="上海虹桥"
        to-code="PEK"
        to-city="北京首都"
        depart-time="08:30"
        arrive-time="10:45"
        duration-text="2h15m"
        cabin="经济舱"
        @on-action="onAction"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('flightCard.demo.states') }}</text>
      <see-flight-card
        airline="中国国航"
        flight-no="CA1831"
        from-code="PEK"
        from-city="北京首都"
        to-code="CAN"
        to-city="广州白云"
        depart-time="21:10"
        arrive-time="00:25"
        :day-offset="1"
        gate="C12"
        seat="32A"
        status="boarding"
        @on-action="onAction"
      />
      <view class="gap" />
      <see-flight-card flight-no="CZ3101" from-code="CAN" to-code="SHA" depart-time="12:00" arrive-time="14:20" :stops="1" status="delayed" />
      <view class="gap" />
      <see-flight-card flight-no="HU7601" from-code="HAK" to-code="PEK" depart-time="09:00" arrive-time="12:40" status="cancelled" />

      <text class="title">{{ t('flightCard.demo.disabled') }}</text>
      <see-flight-card flight-no="MU5102" from-code="PEK" to-code="SHA" depart-time="18:00" arrive-time="20:15" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/flightCard'

const { t } = useDemoI18n('navbar.seeFlightCard', pageMessages)

const last = ref('')

const onAction = (status: string) => {
  last.value = 'action ' + status
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-card-list;
</style>
