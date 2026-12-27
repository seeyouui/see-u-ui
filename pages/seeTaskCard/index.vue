<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('taskCard.demo.basic') }}</text>
      <see-task-card
        title="浏览 3 个商品"
        desc="每日 0 点刷新"
        reward-text="+20 积分"
        :current="0"
        :target="3"
        @on-action="onAction"
        @on-click="last = 'click'"
      />
      <view class="gap" />
      <see-task-card title="分享给好友" reward-text="+10 积分" :current="1" :target="2" status="doing" @on-action="onAction" />

      <text class="title">{{ t('taskCard.demo.states') }}</text>
      <see-task-card
        title="完成首单"
        desc="奖励将发放到积分账户"
        reward-text="+50 积分"
        :current="1"
        :target="1"
        status="claimable"
        @on-action="onAction"
      />
      <view class="gap" />
      <see-task-card title="完善个人资料" reward-text="+5 积分" status="claimed" />

      <text class="title">{{ t('taskCard.demo.disabled') }}</text>
      <see-task-card title="邀请 5 位好友" reward-text="+100 积分" :current="2" :target="5" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/taskCard'

const { t } = useDemoI18n('navbar.seeTaskCard', pageMessages)

const last = ref('')

const onAction = (status: string) => {
  last.value = 'action ' + status
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-card-list;
</style>
