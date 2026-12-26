<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('submitBar.demo.basic') }}</text>
      <view class="demo-card">
        <text class="hint">{{ t('submitBar.demo.hint') }}</text>
      </view>
      <view class="spacer" />
    </view>

    <see-submit-bar :price="price" :tip="tip" :button-text="t('submitBar.demo.submit')" @on-submit="onSubmit" />
    <see-toast />
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n, toast } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeSubmitBar')

const price = ref(128.5)
const tip = ref('')

const onSubmit = () => {
  tip.value = ''
  toast.success(t('submitBar.demo.toast'))
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  padding-bottom: 200rpx;
  background: var(--see-bg-color);
  box-sizing: border-box;
}
.title {
  display: block;
  margin: 28rpx 0 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.demo-card {
  padding: 24rpx;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
}
.hint {
  font-size: 26rpx;
  color: var(--see-text-color);
}
.spacer {
  height: 40vh;
}
</style>
