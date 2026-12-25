<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('warrantyCard.demo.basic') }}</text>
      <see-warranty-card
        name="See 智能手表 S2"
        warranty-no="WR202612250001"
        start-date="2026-01-01"
        end-date="2027-12-31"
        :remaining-days="371"
        :total-days="730"
        coverage="整机保修，非人为损坏免费维修"
        @on-action="onAction"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('warrantyCard.demo.states') }}</text>
      <see-warranty-card
        name="See 蓝牙耳机"
        warranty-no="WR202612250002"
        start-date="2026-01-10"
        end-date="2027-01-10"
        :remaining-days="16"
        :total-days="365"
        status="expiring"
        @on-action="onAction"
      />
      <view class="gap" />
      <see-warranty-card
        name="See 平板电脑"
        warranty-no="WR202512250003"
        start-date="2025-06-01"
        end-date="2026-06-01"
        :remaining-days="0"
        :total-days="365"
        status="expired"
      />
      <view class="gap" />
      <see-warranty-card
        name="See 笔记本电脑"
        warranty-no="WR202612250004"
        start-date="2026-03-01"
        end-date="2028-03-01"
        :remaining-days="430"
        :total-days="730"
        status="claimed"
      />

      <text class="title">{{ t('warrantyCard.demo.disabled') }}</text>
      <see-warranty-card name="See 音箱" warranty-no="WR202612250005" :remaining-days="100" :total-days="365" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeWarrantyCard')

const last = ref('')

const onAction = (status: string) => {
  last.value = 'action ' + status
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
