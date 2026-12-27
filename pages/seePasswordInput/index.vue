<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('passwordInput.demo.basic') }}</text>
      <see-password-input v-model="value1" @on-complete="onComplete" />

      <text class="title">{{ t('passwordInput.demo.plain') }}</text>
      <see-password-input v-model="value2" :is-mask="false" />
    </view>
    <see-toast />
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { toast } from '@/uni_modules/see-u-ui'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/passwordInput'

const { t } = useDemoI18n('navbar.seePasswordInput', pageMessages)

const value1 = ref('')
const value2 = ref('')

const onComplete = () => toast.success(t('passwordInput.demo.toastComplete'))
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
  box-sizing: border-box;
}
.title {
  display: block;
  margin: 24rpx 0 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
</style>
