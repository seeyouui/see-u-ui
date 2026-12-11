<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('imgCropper.demo.basic') }}</text>
      <view class="demo-card">
        <image class="preview" :src="sampleSrc" mode="aspectFill" />
        <see-button title="打开裁剪" type="primary" @click="showBasic = true" />
      </view>

      <text class="title">{{ t('imgCropper.demo.ratio') }}</text>
      <view class="demo-card">
        <see-button title="16:9 裁剪" type="primary" is-hollow @click="showWide = true" />
      </view>

      <text class="title">{{ t('imgCropper.demo.result') }}</text>
      <view class="demo-card">
        <image v-if="resultSrc" class="result" :src="resultSrc" mode="aspectFit" />
        <text v-else class="hint">{{ t('imgCropper.demo.empty') }}</text>
      </view>

      <see-img-cropper v-model:show="showBasic" :src="sampleSrc" @on-confirm="onConfirm" />
      <see-img-cropper
        v-model:show="showWide"
        :src="sampleSrc"
        :aspect-ratio="16 / 9"
        export-type="jpg"
        :output-width="720"
        @on-confirm="onConfirm"
      />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { ImgCropperResult } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeImgCropper')

const sampleSrc = 'https://www.seeuui.cn/logo.png'
const showBasic = ref(false)
const showWide = ref(false)
const resultSrc = ref('')

const onConfirm = (result: ImgCropperResult) => {
  resultSrc.value = result.dataURL || result.tempFilePath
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
  gap: 20rpx;
  align-items: flex-start;
}
.preview {
  width: 160rpx;
  height: 160rpx;
  border-radius: 16rpx;
  background: var(--see-border-color, #eee);
}
.result {
  width: 100%;
  max-height: 480rpx;
  border-radius: 12rpx;
  background: var(--see-border-color, #eee);
}
.hint {
  font-size: 26rpx;
  color: var(--see-tips-color);
}
</style>
