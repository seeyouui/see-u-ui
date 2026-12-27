<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('album.demo.basic') }}</text>
      <view class="demo-card">
        <see-album :urls="urls.slice(0, 3)" />
      </view>

      <text class="title">{{ t('album.demo.single') }}</text>
      <view class="demo-card">
        <see-album :urls="urls.slice(0, 1)" single-size="320rpx" />
      </view>

      <text class="title">{{ t('album.demo.column') }}</text>
      <view class="demo-card">
        <see-album :urls="urls.slice(0, 4)" :column="2" />
      </view>

      <text class="title">{{ t('album.demo.max') }}</text>
      <view class="demo-card">
        <see-album :urls="urls" :max-count="3" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/album'

const { t } = useDemoI18n('navbar.seeAlbum', pageMessages)

const urls = [
  'https://picsum.photos/seed/seeu1/400/400',
  'https://picsum.photos/seed/seeu2/400/400',
  'https://picsum.photos/seed/seeu3/400/400',
  'https://picsum.photos/seed/seeu4/400/400',
  'https://picsum.photos/seed/seeu5/400/400',
  'https://picsum.photos/seed/seeu6/400/400'
]
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page;
@include demo-card;
</style>
