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
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeQueueCard')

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
