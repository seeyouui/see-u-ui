<template>
  <see-config>
    <see-pull-refresh v-model:refreshing="refreshing" :success-text="t('pullRefresh.demo.success')" @on-refresh="onRefresh">
      <view class="page">
        <text class="title">{{ t('pullRefresh.demo.basic') }}</text>
        <view class="demo-card">
          <text class="hint">{{ t('pullRefresh.demo.hint') }}</text>
        </view>

        <text class="title">{{ t('pullRefresh.demo.list') }}</text>
        <view v-for="item in list" :key="item" class="item">
          <text>{{ item }}</text>
        </view>
      </view>
    </see-pull-refresh>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/pullRefresh'

const { t } = useDemoI18n('navbar.seePullRefresh', pageMessages)

const refreshing = ref(false)
const list = ref(Array.from({ length: 12 }, (_, i) => `Item ${i + 1}`))

const onRefresh = () => {
  setTimeout(() => {
    const stamp = Date.now().toString().slice(-4)
    list.value = Array.from({ length: 12 }, (_, i) => `Item ${i + 1} · ${stamp}`)
    refreshing.value = false
  }, 1200)
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page($border-box: true);
@include demo-card;
.hint {
  font-size: 26rpx;
  color: var(--see-text-color);
}
.item {
  margin-top: 16rpx;
  padding: 28rpx 24rpx;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 12rpx;
  font-size: 28rpx;
  color: var(--see-text-color);
}
</style>
