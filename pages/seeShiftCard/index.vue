<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('shiftCard.demo.basic') }}</text>
      <see-shift-card
        title="早班"
        shift-code="SH20261228001"
        date="2026-12-28"
        weekday="周一"
        start-time="08:00"
        end-time="16:00"
        duration="8 小时"
        location="1F 前台"
        assignee="张三"
        status="upcoming"
        @on-swap="onStatus('swap', $event)"
        @on-request-change="onStatus('requestChange', $event)"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('shiftCard.demo.onDuty') }}</text>
      <see-shift-card
        title="夜班"
        shift-code="SH20261225003"
        date="2026-12-25"
        weekday="周五"
        start-time="22:00"
        end-time="06:00"
        duration="8 小时"
        location="急诊科 护士站"
        assignee="李四"
        note="交接：3 床患者需每小时巡视，药品柜钥匙在值班台抽屉"
        status="onDuty"
        @on-check-in="onStatus('checkIn', $event)"
        @on-handoff="onStatus('handoff', $event)"
      />

      <text class="title">{{ t('shiftCard.demo.states') }}</text>
      <see-shift-card
        title="中班"
        shift-code="SH20261224002"
        date="2026-12-24"
        weekday="周四"
        start-time="16:00"
        end-time="00:00"
        duration="8 小时"
        location="2F 餐饮区"
        assignee="王五"
        status="completed"
        @on-detail="onStatus('detail', $event)"
      />
      <view class="gap" />
      <see-shift-card
        title="晚班"
        shift-code="SH20261226004"
        date="2026-12-26"
        weekday="周六"
        start-time="18:00"
        end-time="23:00"
        duration="5 小时"
        location="门店收银台"
        assignee="赵六"
        note="已与孙七换班"
        status="swapped"
        @on-detail="onStatus('detail', $event)"
      />
      <view class="gap" />
      <see-shift-card title="休息" date="2026-12-27" weekday="周日" status="off" @on-detail="onStatus('detail', $event)" />

      <text class="title">{{ t('shiftCard.demo.disabled') }}</text>
      <see-shift-card
        title="早班"
        shift-code="SH20261229001"
        date="2026-12-29"
        weekday="周二"
        start-time="08:00"
        end-time="16:00"
        duration="8 小时"
        location="1F 前台"
        status="upcoming"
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
useNavbarI18n('navbar.seeShiftCard')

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
