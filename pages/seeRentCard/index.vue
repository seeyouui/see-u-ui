<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('rentCard.demo.basic') }}</text>
      <see-rent-card
        title="阳光花园 3 栋 1202"
        contract-no="HT2026120001"
        landlord="王先生"
        :rent="6800"
        period="2026-01-01 至 2026-12-31"
        due-date="2027-01-01"
        address="科技园南路 88 号"
        status="active"
        @on-renew="onStatus('renew', $event)"
        @on-detail="onStatus('detail', $event)"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('rentCard.demo.due') }}</text>
      <see-rent-card
        title="阳光花园 3 栋 1202"
        contract-no="HT2026120001"
        landlord="李经纪"
        :rent="6800"
        period="2026-01-01 至 2026-12-31"
        due-date="2026-12-28"
        address="科技园南路 88 号"
        status="dueSoon"
        @on-pay="onStatus('pay', $event)"
        @on-detail="onStatus('detail', $event)"
      />
      <view class="gap" />
      <see-rent-card
        title="海岸城公寓 8 栋 602"
        contract-no="HT2026110088"
        landlord="陈女士"
        rent="5200.5"
        period="2025-12-01 至 2026-11-30"
        due-date="2026-12-01"
        address="后海滨路 16 号"
        status="overdue"
        @on-pay="onStatus('pay', $event)"
        @on-detail="onStatus('detail', $event)"
      />

      <text class="title">{{ t('rentCard.demo.states') }}</text>
      <see-rent-card
        title="阳光花园 3 栋 1202"
        contract-no="HT2026120001"
        landlord="王先生"
        :rent="6800"
        currency="$"
        period="2026-01-01 至 2026-12-31"
        due-date="2026-12-31"
        address="科技园南路 88 号"
        status="renewing"
        @on-renew="onStatus('renew', $event)"
        @on-detail="onStatus('detail', $event)"
      />
      <view class="gap" />
      <see-rent-card
        title="前海公寓 2 栋 301"
        contract-no="HT2025010012"
        landlord="赵经纪"
        :rent="4500"
        period="2025-01-01 至 2025-12-31"
        address="前海一路 9 号"
        status="ended"
        @on-detail="onStatus('detail', $event)"
      />

      <text class="title">{{ t('rentCard.demo.disabled') }}</text>
      <see-rent-card
        title="阳光花园 3 栋 1202"
        contract-no="HT2026120001"
        landlord="王先生"
        :rent="6800"
        period="2026-01-01 至 2026-12-31"
        due-date="2027-01-01"
        status="active"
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
useNavbarI18n('navbar.seeRentCard')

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
