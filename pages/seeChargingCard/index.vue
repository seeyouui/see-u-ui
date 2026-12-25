<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('chargingCard.demo.basic') }}</text>
      <see-charging-card
        station-name="科技园超级充电站"
        charger-code="GUN-A03"
        connector-type="直流快充"
        :power="120"
        :soc="62"
        :energy="18.6"
        duration="00:25:40"
        :amount="27.9"
        status="charging"
        @on-stop="onStatus('stop', $event)"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('chargingCard.demo.idle') }}</text>
      <see-charging-card
        station-name="市民中心充电站"
        charger-code="GUN-B12"
        connector-type="交流慢充"
        power="7"
        status="idle"
        @on-reserve="onStatus('reserve', $event)"
        @on-start="onStatus('start', $event)"
      />

      <text class="title">{{ t('chargingCard.demo.states') }}</text>
      <see-charging-card
        station-name="市民中心充电站"
        charger-code="GUN-B12"
        connector-type="交流慢充"
        :power="7"
        :soc="100"
        :energy="32.4"
        duration="04:12:08"
        amount="35.64"
        status="completed"
        @on-detail="onStatus('detail', $event)"
        @on-pay="onStatus('pay', $event)"
      />
      <view class="gap" />
      <see-charging-card
        station-name="会展中心充电站"
        charger-code="GUN-C07"
        connector-type="直流快充"
        :power="60"
        soc="未知"
        status="fault"
        @on-detail="onStatus('detail', $event)"
        @on-report="onStatus('report', $event)"
      />
      <view class="gap" />
      <see-charging-card
        station-name="科技园超级充电站"
        charger-code="GUN-A05"
        connector-type="直流快充"
        :power="120"
        :soc="35"
        status="reserved"
        @on-cancel="onStatus('cancel', $event)"
        @on-start="onStatus('start', $event)"
      />

      <text class="title">{{ t('chargingCard.demo.disabled') }}</text>
      <see-charging-card
        station-name="科技园超级充电站"
        charger-code="GUN-A03"
        connector-type="直流快充"
        :power="120"
        :soc="62"
        status="charging"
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
useNavbarI18n('navbar.seeChargingCard')

const last = ref('')

const onStatus = (action: string, status: string) => {
  last.value = action + ' ' + status
}

const onCopy = (code: string) => {
  last.value = 'copy ' + code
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
