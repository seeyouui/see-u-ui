<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('deviceCard.demo.basic') }}</text>
      <see-device-card
        name="客厅空调"
        device-id="AC-20261225001"
        location="客厅"
        model="KFR-35GW"
        firmware="v2.3.1"
        :battery="86"
        :signal="72"
        last-active="2026-12-25 20:30"
        status="online"
        @on-toggle="onStatus('toggle', $event)"
        @on-control="onStatus('control', $event)"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('deviceCard.demo.standby') }}</text>
      <see-device-card
        name="书房台灯"
        device-id="LP-20261225002"
        location="书房"
        model="LED-Desk"
        firmware="v1.0.4"
        battery="市电供电"
        :signal="95"
        last-active="2026-12-25 19:05"
        status="standby"
        @on-toggle="onStatus('toggle', $event)"
        @on-control="onStatus('control', $event)"
      />

      <text class="title">{{ t('deviceCard.demo.states') }}</text>
      <see-device-card
        name="卧室门锁"
        device-id="LK-20261225003"
        location="卧室"
        model="Lock-Pro"
        :battery="12"
        signal="弱"
        last-active="2026-12-24 08:10"
        status="offline"
        @on-reconnect="onStatus('reconnect', $event)"
        @on-diagnose="onStatus('diagnose', $event)"
      />
      <view class="gap" />
      <see-device-card
        name="厨房烟雾报警器"
        device-id="SM-20261225004"
        location="厨房"
        model="Smoke-S1"
        firmware="v3.0.0"
        :battery="64"
        :signal="40"
        last-active="2026-12-25 12:00"
        status="fault"
        @on-reconnect="onStatus('reconnect', $event)"
        @on-diagnose="onStatus('diagnose', $event)"
      />
      <view class="gap" />
      <see-device-card
        name="阳台摄像头"
        device-id="CM-20261225005"
        location="阳台"
        model="Cam-2K"
        firmware="v4.1.0 → v4.2.0"
        :signal="80"
        last-active="2026-12-25 21:00"
        status="upgrading"
        @on-detail="onStatus('detail', $event)"
      />

      <text class="title">{{ t('deviceCard.demo.disabled') }}</text>
      <see-device-card name="客厅空调" device-id="AC-20261225006" location="客厅" :battery="50" status="online" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeDeviceCard')

const last = ref('')

const onStatus = (action: string, status: string) => {
  last.value = action + ' ' + status
}

const onCopy = (id: string) => {
  last.value = 'copy ' + id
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
