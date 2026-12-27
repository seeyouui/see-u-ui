<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('marquee.demo.basic') }}</text>
      <view class="demo-card">
        <see-marquee text="欢迎使用 SeeYouUI 组件库，跨端 · 主题化 · TypeScript · 开箱即用" is-force-scroll />
      </view>

      <text class="title">{{ t('marquee.demo.reverse') }}</text>
      <view class="demo-card">
        <see-marquee text="从左向右滚动 · right direction" direction="right" :speed="40" is-force-scroll />
      </view>

      <text class="title">{{ t('marquee.demo.vertical') }}</text>
      <view class="demo-card">
        <see-marquee text="垂直向上滚动的跑马灯内容" direction="up" :height="48" is-force-scroll />
      </view>

      <text class="title">{{ t('marquee.demo.slot') }}</text>
      <view class="demo-card">
        <see-marquee :gap="40" is-force-scroll>
          <view class="row">
            <see-tag type="primary">新品</see-tag>
            <text class="row-text">SeeYouUI</text>
            <see-tag type="success">跨端</see-tag>
            <text class="row-text">Vue3 + TS</text>
            <see-tag type="warning">主题</see-tag>
          </view>
        </see-marquee>
      </view>

      <text class="title">{{ t('marquee.demo.pause') }}</text>
      <view class="demo-card">
        <see-marquee text="点击下方按钮可暂停 / 继续；也可触摸内容暂停" :is-paused="paused" is-force-scroll />
        <see-button class="btn" :title="paused ? t('marquee.demo.play') : t('marquee.demo.pauseBtn')" @click="paused = !paused" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/marquee'

const { t } = useDemoI18n('navbar.seeMarquee', pageMessages)

const paused = ref(false)
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page;
@include demo-card;
.row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.row-text {
  font-size: 28rpx;
  color: var(--see-text-color);
}
.btn {
  margin-top: 20rpx;
}
</style>
