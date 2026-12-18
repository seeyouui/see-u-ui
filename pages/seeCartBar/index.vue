<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('cartBar.demo.basic') }}</text>
      <see-cart-bar
        v-model:is-checked-all="all"
        :checked-count="all ? 3 : 2"
        :total-price="all ? 198 : 148.5"
        :is-fixed="false"
        :is-safe-area="false"
        @on-checkout="last = 'checkout'"
      />

      <text class="title">{{ t('cartBar.demo.edit') }}</text>
      <see-cart-bar is-edit :checked-count="1" :is-fixed="false" :is-safe-area="false" @on-delete="last = 'delete'" />

      <text class="title">{{ t('cartBar.demo.empty') }}</text>
      <see-cart-bar :checked-count="0" :is-fixed="false" :is-safe-area="false" />

      <text class="hint">{{ t('cartBar.demo.last') }}: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeCartBar')

const all = ref(false)
const last = ref('')
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 0;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.title {
  display: block;
  margin: 28rpx 24rpx 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.hint {
  display: block;
  margin: 24rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
