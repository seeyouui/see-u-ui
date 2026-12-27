<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('approvalCard.demo.basic') }}</text>
      <see-approval-card
        title="差旅费报销"
        approval-no="SP202612250001"
        applicant="张三"
        apply-time="2026-12-25 10:00"
        :amount="1280.5"
        reason="上海出差交通与住宿费用，含往返高铁票与两晚酒店住宿。"
        status="pending"
        @on-approve="last = 'approve'"
        @on-reject="last = 'reject'"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('approvalCard.demo.states') }}</text>
      <see-approval-card
        title="采购申请"
        approval-no="SP202612250002"
        applicant="李四"
        apply-time="2026-12-24 15:30"
        :amount="5600"
        reason="采购办公设备"
        status="approved"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-approval-card
        title="请假申请"
        approval-no="SP202612250003"
        applicant="王五"
        apply-time="2026-12-23 09:10"
        reason="家中有事请假两天"
        status="rejected"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-approval-card title="用章申请" approval-no="SP202612250004" applicant="赵六" status="withdrawn" @on-detail="onDetail" />

      <text class="title">{{ t('approvalCard.demo.disabled') }}</text>
      <see-approval-card title="付款申请" approval-no="SP202612250005" applicant="张三" :amount="9800" status="pending" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/approvalCard'

const { t } = useDemoI18n('navbar.seeApprovalCard', pageMessages)

const last = ref('')

const onDetail = (status: string) => {
  last.value = 'detail ' + status
}

const onCopy = (no: string) => {
  last.value = 'copy ' + no
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-card-list;
</style>
