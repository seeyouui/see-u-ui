<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('sidebar.demo.basic') }}</text>
      <view class="panel">
        <see-sidebar v-model="active" :items="basicItems" />
        <view class="content">
          <text>{{ t('sidebar.demo.content') }}: {{ activeLabel }}</text>
        </view>
      </view>

      <text class="title">{{ t('sidebar.demo.badge') }}</text>
      <view class="panel">
        <see-sidebar v-model="active2" :items="badgeItems" active-color="#9c27b0" />
        <view class="content">
          <text>{{ active2 }}</text>
        </view>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeSidebar')

const active = ref(0)
const active2 = ref('hot')

const basicItems = computed(() => [{ title: t('sidebar.demo.cat1') }, { title: t('sidebar.demo.cat2') }, { title: t('sidebar.demo.cat3') }])

const badgeItems = computed(() => [
  { title: t('sidebar.demo.hot'), name: 'hot', badge: 5 },
  { title: t('sidebar.demo.new'), name: 'new', dot: true },
  { title: t('sidebar.demo.off'), name: 'off', isDisabled: true }
])

const activeLabel = computed(() => basicItems.value[Number(active.value)]?.title || '')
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
.panel {
  display: flex;
  min-height: 360rpx;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
  overflow: hidden;
}
.content {
  flex: 1;
  padding: 32rpx;
  background: var(--see-bg-color, #fff);
}
</style>
