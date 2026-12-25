<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('addressCard.demo.basic') }}</text>
      <see-address-card
        :name="t('addressCard.demo.name')"
        phone="138****0000"
        :address="t('addressCard.demo.address')"
        is-default
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('addressCard.demo.edit') }}</text>
      <see-address-card
        :name="t('addressCard.demo.name')"
        phone="138****0000"
        :address="t('addressCard.demo.address')"
        :tag="t('addressCard.demo.tag')"
        is-editable
        :is-arrow="false"
        @on-edit="last = 'edit'"
      />

      <text class="title">{{ t('addressCard.demo.empty') }}</text>
      <see-address-card @on-click="last = 'select'" />

      <text class="hint">{{ t('addressCard.demo.last') }}: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeAddressCard')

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
.hint {
  display: block;
  margin-top: 24rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
