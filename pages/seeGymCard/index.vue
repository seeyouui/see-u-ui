<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('gymCard.demo.basic') }}</text>
      <see-gym-card
        venue="星动健身（科技园店）"
        plan="年卡会员"
        card-code="GYM2026120001"
        coach="李教练"
        period="2026-01-01 至 2026-12-31"
        :remaining="365"
        remaining-unit="days"
        location="3F 力量区"
        status="active"
        @on-book="onStatus('book', $event)"
        @on-detail="onStatus('detail', $event)"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('gymCard.demo.booked') }}</text>
      <see-gym-card
        venue="星动健身（科技园店）"
        plan="动感单车课"
        card-code="BK20261226008"
        coach="王教练"
        period="2026-12-26 19:00-20:00"
        :remaining="8"
        location="2F 单车房"
        status="booked"
        @on-cancel="onStatus('cancel', $event)"
        @on-check-in="onStatus('checkIn', $event)"
      />
      <view class="gap" />
      <see-gym-card
        venue="星动健身（海岸城店）"
        plan="私教体验课"
        card-code="BK20261225012"
        coach="陈教练"
        period="2026-12-25 10:00-11:00"
        remaining="1"
        location="1F 私教区"
        status="checkedIn"
        @on-review="onStatus('review', $event)"
        @on-detail="onStatus('detail', $event)"
      />

      <text class="title">{{ t('gymCard.demo.states') }}</text>
      <see-gym-card
        venue="星动健身（海岸城店）"
        plan="瑜伽团课"
        card-code="BK20261220003"
        coach="赵教练"
        period="2026-12-20 18:30-19:30"
        remaining="不限次"
        location="4F 瑜伽室"
        status="completed"
        @on-review="onStatus('review', $event)"
        @on-detail="onStatus('detail', $event)"
      />
      <view class="gap" />
      <see-gym-card
        venue="星动健身（科技园店）"
        plan="季卡会员"
        card-code="GYM2026090007"
        period="2026-09-01 至 2026-11-30"
        :remaining="0"
        remaining-unit="days"
        status="expired"
        @on-renew="onStatus('renew', $event)"
        @on-detail="onStatus('detail', $event)"
      />
      <view class="gap" />
      <see-gym-card
        venue="星动健身（科技园店）"
        plan="年卡会员"
        card-code="GYM2026030015"
        period="2026-03-01 至 2027-02-28"
        remaining="120"
        remaining-unit="days"
        status="frozen"
        @on-unfreeze="onStatus('unfreeze', $event)"
        @on-detail="onStatus('detail', $event)"
      />

      <text class="title">{{ t('gymCard.demo.disabled') }}</text>
      <see-gym-card
        venue="星动健身（科技园店）"
        plan="年卡会员"
        card-code="GYM2026120001"
        :remaining="365"
        remaining-unit="days"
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
useNavbarI18n('navbar.seeGymCard')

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
