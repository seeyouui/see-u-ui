<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('imagePreview.demo.basic') }}</text>
      <view class="demo-card">
        <view class="thumbs">
          <image v-for="(src, index) in images" :key="src" class="thumb" :src="src" mode="aspectFill" @tap="openAt(index)" />
        </view>
        <see-button type="primary" :title="t('imagePreview.demo.open')" @click="openAt(0)" />
        <see-button class="mt" type="info" :title="t('imagePreview.demo.openAt')" @click="openAt(1)" />
        <see-button class="mt" type="warning" :title="t('imagePreview.demo.noCloseOnImage')" @click="openKeep" />
        <text class="hint">{{ t('imagePreview.demo.zoomHint') }}</text>
        <text v-if="lastIndex >= 0" class="hint">{{ t('imagePreview.demo.current') }}: {{ lastIndex }}</text>
      </view>

      <see-image-preview v-model:show="show" :images="images" :start-position="start" :is-close-on-click-image="closeOnImage" @on-change="onChange" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeImagePreview')

const images = [
  'https://www.seeuui.cn/logo.png',
  'https://cdn.jsdelivr.net/gh/seeyouui/see-u-ui@main/static/logo.png',
  'https://www.seeuui.cn/favicon.ico'
]

const show = ref(false)
const start = ref(0)
const closeOnImage = ref(true)
const lastIndex = ref(-1)

const openAt = (index: number) => {
  start.value = index
  closeOnImage.value = true
  show.value = true
}

const openKeep = () => {
  start.value = 0
  closeOnImage.value = false
  show.value = true
}

const onChange = (index: number) => {
  lastIndex.value = index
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
}
.thumbs {
  display: flex;
  gap: 16rpx;
  margin-bottom: 24rpx;
}
.thumb {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background: var(--see-fill-color-light, #f2f3f5);
}
.mt {
  margin-top: 16rpx;
}
.hint {
  display: block;
  margin-top: 20rpx;
  font-size: 26rpx;
  color: var(--see-text-color);
}
</style>
