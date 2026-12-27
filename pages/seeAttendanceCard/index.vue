<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('attendanceCard.demo.basic') }}</text>
      <see-attendance-card
        title="12-25 周五 · 早班 09:00-18:00"
        location="总部大楼 · Wi-Fi Office-5G"
        status="pending"
        @on-clock-in="last = 'clockIn'"
        @on-click="last = 'click'"
      />
      <view class="gap" />
      <see-attendance-card
        title="12-25 周五 · 早班 09:00-18:00"
        location="总部大楼 · Wi-Fi Office-5G"
        clock-in-time="08:56"
        status="pending"
        @on-clock-out="last = 'clockOut'"
      />

      <text class="title">{{ t('attendanceCard.demo.abnormal') }}</text>
      <see-attendance-card
        title="12-24 周四 · 早班"
        location="总部大楼"
        clock-in-time="09:26"
        clock-out-time="18:05"
        duration="8 小时 39 分"
        note="地铁故障导致迟到"
        status="late"
        @on-supplement="onSupplement"
        @on-appeal="onAppeal"
      />
      <view class="gap" />
      <see-attendance-card
        title="12-23 周三 · 早班"
        location="总部大楼"
        clock-in-time="08:50"
        clock-out-time="17:10"
        duration="8 小时 20 分"
        status="early"
        @on-supplement="onSupplement"
        @on-appeal="onAppeal"
      />
      <view class="gap" />
      <see-attendance-card title="12-22 周二 · 早班" note="未打卡且未请假" status="absent" @on-supplement="onSupplement" @on-appeal="onAppeal" />

      <text class="title">{{ t('attendanceCard.demo.states') }}</text>
      <see-attendance-card
        title="12-21 周一 · 早班"
        location="总部大楼 · Wi-Fi Office-5G"
        clock-in-time="08:52"
        clock-out-time="18:10"
        duration="9 小时 18 分"
        status="normal"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-attendance-card title="12-18 周五 · 早班" note="年假" status="leave" @on-detail="onDetail" />

      <text class="title">{{ t('attendanceCard.demo.disabled') }}</text>
      <see-attendance-card title="12-26 周六 · 加班班次" location="总部大楼" status="pending" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/attendanceCard'

const { t } = useDemoI18n('navbar.seeAttendanceCard', pageMessages)

const last = ref('')

const onSupplement = (status: string) => {
  last.value = 'supplement ' + status
}

const onAppeal = (status: string) => {
  last.value = 'appeal ' + status
}

const onDetail = (status: string) => {
  last.value = 'detail ' + status
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-card-list;
</style>
