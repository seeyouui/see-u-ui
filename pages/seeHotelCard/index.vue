<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('hotelCard.demo.basic') }}</text>
      <see-hotel-card
        name="See 酒店 静安店"
        :rating="4.8"
        room-type="豪华大床房 · 含双早"
        address="上海市静安区南京西路 100 号"
        check-in="12-25 周五"
        check-out="12-27 周日"
        :nights="2"
        :rooms="1"
        :guests="2"
        :price="1360"
        @on-action="onAction"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('hotelCard.demo.states') }}</text>
      <see-hotel-card
        name="See 民宿"
        room-type="山景双床房"
        check-in="12-30 周三"
        check-out="12-31 周四"
        :guests="2"
        :price="399"
        status="pending"
        @on-action="onAction"
      />
      <view class="gap" />
      <see-hotel-card name="See 度假酒店" check-in="12-24 周四" check-out="12-26 周六" :nights="2" :price="1880" status="checkedIn" />
      <view class="gap" />
      <see-hotel-card name="See 商务酒店" check-in="12-10 周四" check-out="12-11 周五" :price="520" status="completed" />
      <view class="gap" />
      <see-hotel-card name="See 精品酒店" check-in="12-01 周二" check-out="12-02 周三" :price="680" status="cancelled" />

      <text class="title">{{ t('hotelCard.demo.disabled') }}</text>
      <see-hotel-card name="See 酒店" check-in="12-25 周五" check-out="12-26 周六" :price="300" status="pending" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeHotelCard')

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
