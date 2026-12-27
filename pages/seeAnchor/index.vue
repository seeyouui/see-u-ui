<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('anchor.demo.basic') }}</text>
      <view class="demo-card layout">
        <see-anchor :items="items" :offset-top="12" @on-change="onChange" />
        <view class="sections">
          <view id="intro" class="section">
            <text class="h">简介</text>
            <text>SeeAnchor 用于页面章节导航。</text>
          </view>
          <view id="api" class="section">
            <text class="h">API</text>
            <text>支持 items / offsetTop / scrollTop。</text>
          </view>
          <view id="a11y" class="section">
            <text class="h">无障碍</text>
            <text>role=navigation，激活项 aria-current。</text>
          </view>
        </view>
      </view>

      <text class="title">{{ t('anchor.demo.horizontal') }}</text>
      <view class="demo-card">
        <see-anchor direction="horizontal" :is-show-ink="false" :items="items" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/anchor'
import type { AnchorItem } from '@/uni_modules/see-u-ui'

const { t } = useDemoI18n('navbar.seeAnchor', pageMessages)

const items = ref<AnchorItem[]>([
  { href: '#intro', title: '简介' },
  { href: '#api', title: 'API' },
  { href: '#a11y', title: '无障碍' }
])

const onChange = (href: string) => {
  console.log('anchor change', href)
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page;
@include demo-card;
.layout {
  display: flex;
  gap: 24rpx;
  align-items: flex-start;
}
.sections {
  flex: 1;
  min-width: 0;
}
.section {
  min-height: 240rpx;
  padding: 16rpx 0;
  border-bottom: 1px solid var(--see-border-color, #eee);
}
.h {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  margin-bottom: 12rpx;
}
</style>
