<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('inviteCard.demo.basic') }}</text>
      <see-invite-card
        desc="邀请好友注册，双方都有奖励"
        invite-code="SEE2026"
        reward-text="每邀请 1 位好友得 20 积分"
        :invited="3"
        :reward="60"
        :target="5"
        @on-copy="last = 'copy'"
        @on-invite="last = 'invite'"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('inviteCard.demo.noTarget') }}</text>
      <see-invite-card title="邀请同事加入团队" invite-code="TEAM88" :invited="12" :reward="120.5" />

      <text class="title">{{ t('inviteCard.demo.states') }}</text>
      <see-invite-card invite-code="SEE2026" :invited="5" :reward="100" :target="5" status="completed" />
      <view class="gap" />
      <see-invite-card invite-code="OLD2025" :invited="2" :target="5" status="expired" />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeInviteCard')

const last = ref('')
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
