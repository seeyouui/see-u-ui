<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('fixedNav.demo.basic') }}</text>
      <view class="demo-card">
        <text class="tip">{{ t('fixedNav.demo.tip') }}</text>
        <see-button title="Toggle" size="small" @click="showBasic = !showBasic" />
        <see-fixed-nav v-model:show="showBasic" :list="list" @on-select="onSelect" />
      </view>

      <text class="title">{{ t('fixedNav.demo.left') }}</text>
      <view class="demo-card">
        <see-button title="Toggle Left" size="small" @click="showLeft = !showLeft" />
        <see-fixed-nav v-model:show="showLeft" position="left" :list="list" offset-bottom="30%" @on-select="onSelect" />
      </view>

      <text class="title">{{ t('fixedNav.demo.noOverlay') }}</text>
      <view class="demo-card">
        <see-button title="Toggle" size="small" @click="showPlain = !showPlain" />
        <see-fixed-nav v-model:show="showPlain" :list="list" :is-overlay="false" offset-top="120" @on-select="onSelect" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { FixedNavItem } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeFixedNav')

const showBasic = ref(false)
const showLeft = ref(false)
const showPlain = ref(false)

const list = ref<FixedNavItem[]>([
  { id: 1, text: '首页', icon: '🏠' },
  { id: 2, text: '分类', icon: '🗂️' },
  { id: 3, text: '购物车', icon: '🛒' },
  { id: 4, text: '我的', icon: '👤' },
  { id: 5, text: '禁用', icon: '⛔', isDisabled: true }
])

const onSelect = (payload: { item: FixedNavItem; index: number }) => {
  uni.showToast({ title: payload.item.text, icon: 'none' })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color);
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
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.tip {
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
