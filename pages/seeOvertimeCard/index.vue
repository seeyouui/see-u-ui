<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('overtimeCard.demo.basic') }}</text>
      <see-overtime-card
        title="周末加班"
        overtime-no="JB202612250001"
        applicant="张三"
        start-time="2026-12-26 09:00"
        end-time="2026-12-26 18:00"
        :hours="8"
        compensation="compOff"
        reason="版本上线支持"
        status="pending"
        @on-withdraw="last = 'withdraw'"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('overtimeCard.demo.approver') }}</text>
      <see-overtime-card
        title="工作日加班"
        overtime-no="JB202612250002"
        applicant="李四"
        start-time="2026-12-25 19:00"
        end-time="2026-12-25 22:00"
        hours="3 小时"
        compensation="pay"
        reason="紧急修复线上问题"
        status="pending"
        is-approver
        @on-approve="last = 'approve'"
        @on-reject="last = 'reject'"
      />

      <text class="title">{{ t('overtimeCard.demo.states') }}</text>
      <see-overtime-card
        title="节假日加班"
        overtime-no="JB202612250003"
        applicant="王五"
        start-time="2026-12-25 10:00"
        end-time="2026-12-25 16:00"
        :hours="6"
        compensation="pay"
        status="approved"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-overtime-card
        title="夜班加班"
        overtime-no="JB202612240004"
        applicant="赵六"
        start-time="2026-12-24 20:00"
        end-time="2026-12-24 23:30"
        :hours="3.5"
        compensation="compOff"
        reason="盘点库存"
        status="rejected"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-overtime-card title="周末加班" overtime-no="JB202612250005" applicant="张三" :hours="4" status="canceled" @on-detail="onDetail" />

      <text class="title">{{ t('overtimeCard.demo.disabled') }}</text>
      <see-overtime-card
        title="周末加班"
        overtime-no="JB202612250006"
        applicant="张三"
        start-time="2026-12-27 09:00"
        end-time="2026-12-27 13:00"
        :hours="4"
        compensation="compOff"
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
useNavbarI18n('navbar.seeOvertimeCard')

const last = ref('')

const onDetail = (status: string) => {
  last.value = 'detail ' + status
}

const onCopy = (no: string) => {
  last.value = 'copy ' + no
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
