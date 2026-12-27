<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('queueCard.demo.basic') }}</text>
      <see-queue-card
        store-name="海底捞 静安店"
        queue-no="A128"
        type-text="小桌 1-2 人"
        current-no="A120"
        :ahead="8"
        :wait-minutes="25"
        tip-text="过号请重新取号"
        @on-cancel="last = 'cancel'"
        @on-refresh="last = 'refresh'"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('queueCard.demo.called') }}</text>
      <see-queue-card store-name="市民服务中心" queue-no="B036" current-no="B036" status="called" tip-text="请前往 3 号窗口" />

      <text class="title">{{ t('queueCard.demo.states') }}</text>
      <see-queue-card store-name="口腔医院 门诊" queue-no="C012" current-no="C015" status="passed" :ahead="0" :wait-minutes="0" />
      <view class="gap" />
      <see-queue-card store-name="银行营业厅" queue-no="D088" status="done" :is-show-refresh="false" />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/queueCard'

const { t } = useDemoI18n('navbar.seeQueueCard', pageMessages)

const last = ref('')
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-card-list;
</style>
