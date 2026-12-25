<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('meetingCard.demo.basic') }}</text>
      <see-meeting-card
        title="产品周会"
        meeting-no="812 3456 7890"
        organizer="张三"
        start-time="12-28 10:00"
        end-time="12-28 11:00"
        duration="1 小时"
        location="3F 会议室 A"
        :attendee-count="8"
        status="upcoming"
        @on-join="onJoin"
        @on-cancel="last = 'cancel'"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('meetingCard.demo.online') }}</text>
      <see-meeting-card
        title="季度复盘"
        meeting-no="556 1234 0001"
        organizer="李四"
        start-time="12-25 14:00"
        end-time="12-25 15:30"
        duration="1.5 小时"
        is-online
        :attendee-count="24"
        status="ongoing"
        @on-join="onJoin"
      />

      <text class="title">{{ t('meetingCard.demo.states') }}</text>
      <see-meeting-card
        title="设计评审"
        meeting-no="700 2222 3333"
        organizer="王五"
        start-time="12-24 15:00"
        end-time="12-24 16:00"
        duration="1 小时"
        location="5F 会议室 C"
        :attendee-count="6"
        status="ended"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-meeting-card
        title="客户沟通会"
        meeting-no="700 4444 5555"
        organizer="赵六"
        start-time="12-26 09:30"
        end-time="12-26 10:00"
        duration="30 分钟"
        is-online
        status="canceled"
        @on-detail="onDetail"
      />

      <text class="title">{{ t('meetingCard.demo.disabled') }}</text>
      <see-meeting-card
        title="年终总结会"
        meeting-no="900 1111 2222"
        organizer="张三"
        start-time="12-31 14:00"
        end-time="12-31 17:00"
        duration="3 小时"
        location="1F 报告厅"
        :attendee-count="60"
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
useNavbarI18n('navbar.seeMeetingCard')

const last = ref('')

const onJoin = (status: string) => {
  last.value = 'join ' + status
}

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
