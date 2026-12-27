<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('drawer.demo.basic') }}</text>
      <text class="hint">{{ t('drawer.demo.basicHint') }}</text>
      <view class="row">
        <see-button type="primary" :title="t('drawer.demo.openLeft')" @click="showLeft = true" />
      </view>

      <text class="title">{{ t('drawer.demo.right') }}</text>
      <view class="row">
        <see-button type="primary" :title="t('drawer.demo.openRight')" @click="showRight = true" />
      </view>

      <text class="title">{{ t('drawer.demo.size') }}</text>
      <view class="row">
        <see-button type="primary" :title="t('drawer.demo.openSize')" @click="showSize = true" />
      </view>

      <text class="title">{{ t('drawer.demo.footer') }}</text>
      <view class="row">
        <see-button type="primary" :title="t('drawer.demo.openFooter')" @click="showFooter = true" />
      </view>

      <see-drawer v-model:show="showLeft" :title="t('drawer.demo.title')">
        <view class="drawer-body">
          <text class="drawer-text">{{ t('drawer.demo.body') }}</text>
          <view v-for="n in 6" :key="n" class="drawer-item">{{ t('drawer.demo.item') }} {{ n }}</view>
        </view>
      </see-drawer>

      <see-drawer v-model:show="showRight" placement="right" :title="t('drawer.demo.detail')" size="60%">
        <view class="drawer-body">
          <text class="drawer-text">{{ t('drawer.demo.body') }}</text>
        </view>
      </see-drawer>

      <see-drawer v-model:show="showSize" :title="t('drawer.demo.filter')" :size="480">
        <view class="drawer-body">
          <text class="drawer-text">{{ t('drawer.demo.body') }}</text>
        </view>
      </see-drawer>

      <see-drawer v-model:show="showFooter" :title="t('drawer.demo.filter')">
        <view class="drawer-body">
          <text class="drawer-text">{{ t('drawer.demo.body') }}</text>
          <view v-for="n in 8" :key="'f' + n" class="drawer-item">{{ t('drawer.demo.item') }} {{ n }}</view>
        </view>
        <template #footer>
          <view class="footer-row">
            <see-button size="small" :title="t('drawer.demo.reset')" @click="showFooter = false" />
            <see-button type="primary" size="small" :title="t('drawer.demo.confirm')" @click="showFooter = false" />
          </view>
        </template>
      </see-drawer>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/drawer'

const { t } = useDemoI18n('navbar.seeDrawer', pageMessages)

const showLeft = ref(false)
const showRight = ref(false)
const showSize = ref(false)
const showFooter = ref(false)
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 32rpx 80rpx;
  background: var(--see-bg-color);
}

.title {
  display: block;
  margin: 32rpx 0 12rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: var(--see-main-color);
}

.hint {
  display: block;
  margin-bottom: 16rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.drawer-body {
  padding: 24rpx 32rpx;
}

.drawer-text {
  display: block;
  margin-bottom: 24rpx;
  font-size: 28rpx;
  line-height: 1.6;
  color: var(--see-content-color);
}

.drawer-item {
  padding: 24rpx 0;
  font-size: 28rpx;
  color: var(--see-main-color);
  border-bottom: 1px solid var(--see-border-four-color);
}

.footer-row {
  display: flex;
  gap: 16rpx;
  justify-content: flex-end;
}
</style>
