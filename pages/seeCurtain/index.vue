<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('curtain.demo.basic') }}</text>
      <view class="demo-card">
        <see-button :title="t('curtain.demo.open')" type="primary" @click="showBasic = true" />
      </view>

      <text class="title">{{ t('curtain.demo.closePos') }}</text>
      <view class="demo-card">
        <see-button :title="t('curtain.demo.openTopRight')" @click="showTopRight = true" />
      </view>

      <text class="title">{{ t('curtain.demo.overlay') }}</text>
      <view class="demo-card">
        <see-button :title="t('curtain.demo.openOverlay')" @click="showOverlay = true" />
      </view>

      <text class="title">{{ t('curtain.demo.custom') }}</text>
      <view class="demo-card">
        <see-button :title="t('curtain.demo.openCustom')" @click="showCustom = true" />
      </view>

      <see-curtain v-model:show="showBasic" :src="demoSrc" @on-click="onClick" />
      <see-curtain v-model:show="showTopRight" :src="demoSrc" close-position="top-right" />
      <see-curtain v-model:show="showOverlay" :src="demoSrc" close-position="inset" is-close-on-click-overlay />
      <see-curtain v-model:show="showCustom" close-position="bottom">
        <view class="custom">
          <text class="custom-title">SeeYouUI</text>
          <text class="custom-desc">{{ t('curtain.demo.customBody') }}</text>
        </view>
      </see-curtain>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeCurtain')

const demoSrc = 'https://www.seeuui.cn/logo.png'
const showBasic = ref(false)
const showTopRight = ref(false)
const showOverlay = ref(false)
const showCustom = ref(false)

const onClick = () => {
  uni.showToast({ title: 'click', icon: 'none' })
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
.custom {
  padding: 48rpx 32rpx;
  border-radius: 16rpx;
  background: linear-gradient(135deg, #3c9cff, #5ac8fa);
  text-align: center;
}
.custom-title {
  display: block;
  color: #fff;
  font-size: 40rpx;
  font-weight: 600;
  margin-bottom: 12rpx;
}
.custom-desc {
  display: block;
  color: rgba(255, 255, 255, 0.9);
  font-size: 26rpx;
}
</style>
