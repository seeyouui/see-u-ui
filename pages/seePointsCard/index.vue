<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('pointsCard.demo.basic') }}</text>
      <see-points-card
        :points="12800"
        level-text="黄金会员"
        :expiring-points="300"
        expire-text="2026-12-31 到期"
        :next-level-points="20000"
        @on-redeem="onRedeem"
        @on-detail="last = 'detail'"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('pointsCard.demo.states') }}</text>
      <see-points-card :points="5600" level-text="白银会员" status="frozen" />
      <view class="gap" />
      <see-points-card :points="0" expire-text="2026-12-01 已过期" status="expired" />

      <text class="title">{{ t('pointsCard.demo.disabled') }}</text>
      <see-points-card :points="800" :next-level-points="1000" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/pointsCard'

const { t } = useDemoI18n('navbar.seePointsCard', pageMessages)

const last = ref('')

const onRedeem = (points: number) => {
  last.value = 'redeem ' + points
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-card-list;
</style>
