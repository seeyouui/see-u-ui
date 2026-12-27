<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('cellGroup.demo.basic') }}</text>
      <see-cell-group :title="t('cellGroup.demo.settings')">
        <see-cell :title="t('cellGroup.demo.nickname')" value="Mike" is-link />
        <see-cell :title="t('cellGroup.demo.phone')" value="138****0000" />
        <see-cell :title="t('cellGroup.demo.about')" is-link />
      </see-cell-group>

      <text class="title">{{ t('cellGroup.demo.inset') }}</text>
      <see-cell-group :title="t('cellGroup.demo.account')" is-inset>
        <see-cell :title="t('cellGroup.demo.security')" is-link />
        <see-cell :title="t('cellGroup.demo.privacy')" is-link />
      </see-cell-group>

      <text class="title">{{ t('cellGroup.demo.noBorder') }}</text>
      <see-cell-group :title="t('cellGroup.demo.settings')" :border="false">
        <see-cell :title="t('cellGroup.demo.nickname')" value="Mike" />
        <see-cell :title="t('cellGroup.demo.phone')" value="138****0000" />
      </see-cell-group>

      <text class="title">{{ t('cellGroup.demo.customTitle') }}</text>
      <see-cell-group is-inset>
        <template #title>
          <text class="custom-title">{{ t('cellGroup.demo.customTitleText') }}</text>
        </template>
        <see-cell :title="t('cellGroup.demo.security')" is-link />
        <see-cell :title="t('cellGroup.demo.about')" is-link />
      </see-cell-group>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/cellGroup'

const { t } = useDemoI18n('navbar.seeCellGroup', pageMessages)
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 0 48rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.title {
  display: block;
  margin: 28rpx 30rpx 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.custom-title {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--see-primary);
}
</style>
