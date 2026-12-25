<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('tripCard.demo.basic') }}</text>
      <see-trip-card
        title="上海客户拜访"
        trip-no="CC202612250001"
        applicant="张三"
        departure="北京"
        destination="上海"
        start-date="2026-12-28"
        end-date="2026-12-30"
        duration="3 天"
        transport="高铁"
        budget="¥3,500.00"
        reason="拜访重点客户，洽谈 2027 年度合作方案。"
        status="pending"
        @on-withdraw="last = 'withdraw'"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('tripCard.demo.approver') }}</text>
      <see-trip-card
        title="深圳技术交流"
        trip-no="CC202612250002"
        applicant="李四"
        departure="广州"
        destination="深圳"
        start-date="2026-12-26"
        end-date="2026-12-26"
        duration="1 天"
        transport="城际列车"
        budget="¥800.00"
        reason="参加技术交流会"
        status="pending"
        is-approver
        @on-approve="last = 'approve'"
        @on-reject="last = 'reject'"
      />

      <text class="title">{{ t('tripCard.demo.states') }}</text>
      <see-trip-card
        title="杭州项目评审"
        trip-no="CC202612250003"
        applicant="王五"
        departure="上海"
        destination="杭州"
        start-date="2026-12-29"
        end-date="2026-12-31"
        duration="3 天"
        transport="飞机"
        budget="¥4,200.00"
        status="approved"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-trip-card
        title="成都供应商考察"
        trip-no="CC202612250004"
        applicant="赵六"
        departure="重庆"
        destination="成都"
        start-date="2026-12-24"
        end-date="2026-12-27"
        duration="4 天"
        transport="高铁"
        status="ongoing"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-trip-card
        title="南京展会"
        trip-no="CC202612250005"
        applicant="张三"
        departure="北京"
        destination="南京"
        duration="2 天"
        status="completed"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-trip-card
        title="武汉培训"
        trip-no="CC202612250006"
        applicant="李四"
        departure="长沙"
        destination="武汉"
        duration="2 天"
        status="rejected"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-trip-card title="西安调研" trip-no="CC202612250007" applicant="王五" duration="1 天" status="canceled" @on-detail="onDetail" />

      <text class="title">{{ t('tripCard.demo.disabled') }}</text>
      <see-trip-card
        title="上海客户拜访"
        trip-no="CC202612250008"
        applicant="张三"
        departure="北京"
        destination="上海"
        start-date="2026-12-28"
        end-date="2026-12-30"
        duration="3 天"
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
useNavbarI18n('navbar.seeTripCard')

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
