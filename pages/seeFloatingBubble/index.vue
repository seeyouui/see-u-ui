<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('floatingBubble.demo.basic') }}</text>
      <view class="demo-card">
        <text class="hint">{{ t('floatingBubble.demo.basicHint') }}</text>
        <text v-if="offsetInfo" class="hint">{{ offsetInfo }}</text>
      </view>

      <text class="title">{{ t('floatingBubble.demo.axis') }}</text>
      <view class="demo-card">
        <text class="hint">{{ t('floatingBubble.demo.axisHint') }}</text>
      </view>

      <text class="title">{{ t('floatingBubble.demo.lock') }}</text>
      <view class="demo-card">
        <text class="hint">{{ t('floatingBubble.demo.lockHint') }}</text>
      </view>

      <text class="title">{{ t('floatingBubble.demo.offset') }}</text>
      <view class="demo-card">
        <text class="hint">{{ t('floatingBubble.demo.offsetHint') }}</text>
        <text class="hint">x={{ controlled.x }} y={{ controlled.y }}</text>
      </view>

      <view class="spacer" />
    </view>

    <see-floating-bubble icon="💬" @on-click="onClick" @on-offset-change="onOffsetChange" />
    <see-floating-bubble icon="☎" axis="y" magnetic="y" :left="24" :top="180" bg-color="var(--see-success, #5ac725)" @on-click="onClick" />
    <see-floating-bubble icon="★" axis="lock" :left="24" :bottom="120" bg-color="var(--see-warning, #f9ae3d)" @on-click="onClick" />
    <see-floating-bubble v-model:offset="controlled" :right="24" :bottom="220" @on-click="onClick">
      <text class="custom">{{ t('floatingBubble.demo.custom') }}</text>
    </see-floating-bubble>
    <see-toast />
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n, toast } from '@/uni_modules/see-u-ui'
import type { FloatingBubbleOffset } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeFloatingBubble')

const offsetInfo = ref('')
const controlled = ref<FloatingBubbleOffset>({ x: 280, y: 420 })

const onOffsetChange = (offset: FloatingBubbleOffset) => {
  offsetInfo.value = 'x=' + offset.x + ' y=' + offset.y
}

const onClick = () => {
  toast.success(t('floatingBubble.demo.toast'))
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
.hint {
  display: block;
  font-size: 26rpx;
  color: var(--see-text-color);
  line-height: 1.5;
}
.spacer {
  height: 320rpx;
}
.custom {
  font-size: 22rpx;
  color: var(--see-dark-text, #fff);
  padding: 0 8rpx;
  text-align: center;
  line-height: 1.2;
}
</style>
