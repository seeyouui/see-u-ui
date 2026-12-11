<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('highlight.demo.basic') }}</text>
      <view class="demo-card">
        <see-highlight source-string="欢迎使用 SeeYouUI 组件库" keywords="SeeYouUI" @on-click-highlight="onHit" />
      </view>

      <text class="title">{{ t('highlight.demo.multi') }}</text>
      <view class="demo-card">
        <see-highlight source-string="Vue3 + TypeScript + uni-app 跨端组件" :keywords="['Vue3', 'uni-app', '组件']" @on-click-highlight="onHit" />
      </view>

      <text class="title">{{ t('highlight.demo.case') }}</text>
      <view class="demo-card">
        <see-highlight source-string="SeeYouUI / seeyouui / SEEYOUUI" keywords="SeeYouUI" :is-case-sensitive="true" />
      </view>

      <text class="title">{{ t('highlight.demo.style') }}</text>
      <view class="demo-card">
        <see-highlight source-string="搜索结果中的关键词会被高亮显示" keywords="关键词" color="#fff" bg-color="var(--see-warning, #f9ae3d)" />
      </view>

      <text v-if="hit" class="hint">{{ hit }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeHighlight')

const hit = ref('')
const onHit = (payload: { text: string; index: number }) => {
  hit.value = t('highlight.demo.clicked') + ' ' + payload.text + ' #' + payload.index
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
  font-size: 28rpx;
  line-height: 1.6;
}
.hint {
  display: block;
  margin-top: 24rpx;
  font-size: 26rpx;
  color: var(--see-primary, #3c9cff);
}
</style>
