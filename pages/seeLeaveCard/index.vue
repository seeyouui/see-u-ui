<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('leaveCard.demo.basic') }}</text>
      <see-leave-card
        title="年假"
        leave-no="QJ202612250001"
        applicant="张三"
        start-time="2026-12-28 09:00"
        end-time="2026-12-29 18:00"
        duration="2 天"
        reason="回老家探亲，需提前安排好工作交接。"
        status="pending"
        @on-withdraw="last = 'withdraw'"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('leaveCard.demo.approver') }}</text>
      <see-leave-card
        title="病假"
        leave-no="QJ202612250002"
        applicant="李四"
        start-time="2026-12-25 09:00"
        end-time="2026-12-25 13:00"
        duration="4 小时"
        reason="身体不适，需去医院就诊"
        status="pending"
        is-approver
        @on-approve="last = 'approve'"
        @on-reject="last = 'reject'"
      />

      <text class="title">{{ t('leaveCard.demo.states') }}</text>
      <see-leave-card
        title="事假"
        leave-no="QJ202612250003"
        applicant="王五"
        start-time="2026-12-22 14:00"
        end-time="2026-12-22 18:00"
        duration="0.5 天"
        reason="办理个人事务"
        status="approved"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-leave-card
        title="调休"
        leave-no="QJ202612250004"
        applicant="赵六"
        start-time="2026-12-24 09:00"
        end-time="2026-12-24 18:00"
        duration="1 天"
        status="rejected"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-leave-card title="婚假" leave-no="QJ202612250005" applicant="张三" duration="3 天" status="canceled" @on-detail="onDetail" />

      <text class="title">{{ t('leaveCard.demo.disabled') }}</text>
      <see-leave-card
        title="年假"
        leave-no="QJ202612250006"
        applicant="张三"
        start-time="2026-12-30 09:00"
        end-time="2026-12-30 18:00"
        duration="1 天"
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
useNavbarI18n('navbar.seeLeaveCard')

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
