<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('trainCard.demo.basic') }}</text>
      <see-train-card
        train-no="G1234"
        train-type="高铁"
        date-text="12-25 周五"
        depart-time="08:00"
        arrive-time="12:28"
        from-station="上海虹桥"
        to-station="北京南"
        duration-text="4时28分"
        gate="A12"
        carriage="05"
        seat="12A"
        seat-class="二等座"
        passenger="张三"
        :price="553"
        @on-action="onAction"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('trainCard.demo.states') }}</text>
      <see-train-card
        train-no="D2286"
        train-type="动车"
        depart-time="18:10"
        arrive-time="20:05"
        from-station="杭州东"
        to-station="南京南"
        duration-text="1时55分"
        seat-class="一等座"
        :price="117.5"
        status="pending"
        @on-action="onAction"
      />
      <view class="gap" />
      <see-train-card
        train-no="Z282"
        depart-time="21:20"
        arrive-time="07:45"
        day-offset="+1"
        from-station="北京"
        to-station="西安"
        carriage="08"
        seat="15 下铺"
        seat-class="硬卧"
        :price="263.5"
        status="departed"
      />
      <view class="gap" />
      <see-train-card
        train-no="G7"
        depart-time="09:00"
        arrive-time="13:28"
        from-station="北京南"
        to-station="上海虹桥"
        :price="553"
        status="arrived"
      />
      <view class="gap" />
      <see-train-card
        train-no="G101"
        depart-time="10:00"
        arrive-time="11:30"
        from-station="上海"
        to-station="南京"
        :price="134.5"
        status="refunded"
      />

      <text class="title">{{ t('trainCard.demo.disabled') }}</text>
      <see-train-card
        train-no="G88"
        depart-time="07:30"
        arrive-time="09:10"
        from-station="广州南"
        to-station="深圳北"
        :price="74.5"
        status="pending"
        is-disabled
      />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeTrainCard')

const last = ref('')

const onAction = (status: string) => {
  last.value = 'action ' + status
}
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
