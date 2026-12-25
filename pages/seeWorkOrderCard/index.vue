<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('workOrderCard.demo.basic') }}</text>
      <see-work-order-card
        title="打印机无法连接网络"
        order-no="WO202612250001"
        priority="high"
        category="IT 设备"
        reporter="张三"
        assignee="李四"
        created-time="2026-12-25 09:00"
        due-time="2026-12-26 18:00"
        description="三楼打印机无法连接公司网络，重启后仍无法打印。"
        status="open"
        @on-accept="last = 'accept'"
        @on-start="last = 'start'"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('workOrderCard.demo.processing') }}</text>
      <see-work-order-card
        title="会议室投影仪故障"
        order-no="WO202612250002"
        priority="urgent"
        category="会议设备"
        reporter="王五"
        assignee="赵六"
        created-time="2026-12-25 10:30"
        due-time="2026-12-25 17:00"
        description="投影仪开机无画面"
        status="processing"
        @on-resolve="last = 'resolve'"
        @on-complete="last = 'complete'"
      />

      <text class="title">{{ t('workOrderCard.demo.states') }}</text>
      <see-work-order-card
        title="办公软件安装申请"
        order-no="WO202612250003"
        priority="medium"
        category="软件"
        reporter="孙八"
        assignee="李四"
        status="resolved"
        @on-detail="onDetail"
        @on-reopen="onReopen"
      />
      <view class="gap" />
      <see-work-order-card
        title="门禁卡补办"
        order-no="WO202612250004"
        priority="low"
        reporter="周九"
        status="closed"
        @on-detail="onDetail"
        @on-reopen="onReopen"
      />
      <view class="gap" />
      <see-work-order-card
        title="工位调整申请"
        order-no="WO202612250005"
        reporter="吴十"
        status="canceled"
        @on-detail="onDetail"
        @on-reopen="onReopen"
      />

      <text class="title">{{ t('workOrderCard.demo.priority') }}</text>
      <see-work-order-card title="低优先级工单" order-no="WO202612250006" priority="low" category="其他" status="open" />
      <view class="gap" />
      <see-work-order-card title="中优先级工单" order-no="WO202612250007" priority="medium" category="其他" status="open" />

      <text class="title">{{ t('workOrderCard.demo.disabled') }}</text>
      <see-work-order-card title="打印机无法连接网络" order-no="WO202612250008" priority="high" reporter="张三" status="open" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeWorkOrderCard')

const last = ref('')

const onDetail = (status: string) => {
  last.value = 'detail ' + status
}

const onReopen = (status: string) => {
  last.value = 'reopen ' + status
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
