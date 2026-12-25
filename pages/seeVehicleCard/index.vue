<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('vehicleCard.demo.basic') }}</text>
      <see-vehicle-card
        name="丰田 凯美瑞 2.5G"
        plate-no="沪A·D12345"
        driver="张三"
        :mileage="32580"
        :energy-level="68"
        inspection-expiry="2027-03-18"
        insurance-expiry="2027-01-05"
        status="available"
        @on-reserve="last = 'reserve'"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('vehicleCard.demo.inUse') }}</text>
      <see-vehicle-card
        name="比亚迪 汉 EV"
        plate-no="沪A·E67890"
        driver="李四"
        mileage="18,200"
        :energy-level="42"
        energy-type="battery"
        inspection-expiry="2027-06-30"
        insurance-expiry="2027-05-12"
        status="inUse"
        @on-report="onStatus('report', $event)"
        @on-return="onStatus('return', $event)"
      />

      <text class="title">{{ t('vehicleCard.demo.reserved') }}</text>
      <see-vehicle-card
        name="别克 GL8"
        plate-no="沪A·F24680"
        driver="王五"
        :mileage="56210"
        :energy-level="15"
        inspection-expiry="2026-12-31"
        insurance-expiry="2027-02-20"
        status="reserved"
        @on-cancel="onStatus('cancel', $event)"
      />

      <text class="title">{{ t('vehicleCard.demo.states') }}</text>
      <see-vehicle-card
        name="大众 帕萨特"
        plate-no="沪A·G13579"
        :mileage="88900"
        energy-level="维修中"
        status="maintenance"
        @on-detail="onStatus('detail', $event)"
      />
      <view class="gap" />
      <see-vehicle-card
        name="本田 雅阁"
        plate-no="沪A·H11223"
        :mileage="120500"
        :energy-level="0"
        status="offline"
        @on-detail="onStatus('detail', $event)"
      />

      <text class="title">{{ t('vehicleCard.demo.disabled') }}</text>
      <see-vehicle-card name="丰田 凯美瑞 2.5G" plate-no="沪A·D12345" driver="张三" :energy-level="68" status="available" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeVehicleCard')

const last = ref('')

const onStatus = (action: string, status: string) => {
  last.value = action + ' ' + status
}

const onCopy = (plate: string) => {
  last.value = 'copy ' + plate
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
