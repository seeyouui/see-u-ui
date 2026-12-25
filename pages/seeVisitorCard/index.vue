<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('visitorCard.demo.basic') }}</text>
      <see-visitor-card
        visitor-name="张三"
        company="示例科技有限公司"
        phone="138****0001"
        visit-no="FK202612250001"
        host="李四"
        visit-time="2026-12-26 10:00"
        location="总部大楼 · 东门"
        purpose="商务洽谈，讨论 2027 年度合作方案。"
        status="pending"
        @on-cancel="last = 'cancel'"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('visitorCard.demo.approver') }}</text>
      <see-visitor-card
        visitor-name="陈七"
        company="未来设计工作室"
        phone="139****0002"
        visit-no="FK202612250002"
        host="李四"
        visit-time="2026-12-26 15:00"
        location="总部大楼 · 东门"
        purpose="方案评审"
        status="pending"
        is-approver
        @on-approve="last = 'approve'"
        @on-reject="last = 'reject'"
      />

      <text class="title">{{ t('visitorCard.demo.approved') }}</text>
      <see-visitor-card
        visitor-name="王五"
        company="园区合作伙伴"
        visit-no="FK202612250003"
        host="赵六"
        visit-time="2026-12-25 14:00"
        location="研发中心 · 南门"
        purpose="设备交付"
        status="approved"
        @on-show-pass="last = 'showPass'"
        @on-check-in="last = 'checkIn'"
      />

      <text class="title">{{ t('visitorCard.demo.states') }}</text>
      <see-visitor-card
        visitor-name="孙八"
        company="示例科技有限公司"
        visit-no="FK202612250004"
        host="赵六"
        visit-time="2026-12-25 09:30"
        location="研发中心 · 南门"
        status="checkedIn"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-visitor-card
        visitor-name="周九"
        visit-no="FK202612250005"
        host="李四"
        visit-time="2026-12-24 10:00"
        status="completed"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-visitor-card
        visitor-name="吴十"
        visit-no="FK202612250006"
        host="李四"
        visit-time="2026-12-23 10:00"
        status="rejected"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-visitor-card
        visitor-name="郑一"
        visit-no="FK202612250007"
        host="赵六"
        visit-time="2026-12-20 10:00"
        status="expired"
        @on-detail="onDetail"
      />

      <text class="title">{{ t('visitorCard.demo.disabled') }}</text>
      <see-visitor-card visitor-name="张三" visit-no="FK202612250008" host="李四" visit-time="2026-12-27 10:00" status="pending" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeVisitorCard')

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
