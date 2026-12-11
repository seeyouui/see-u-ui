<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('barrage.demo.basic') }}</text>
      <view class="stage">
        <see-barrage ref="barrageRef" :list="list" :rows="4" :height="280" />
      </view>
      <see-button :title="t('barrage.demo.add')" type="primary" @click="onAdd" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeBarrage')

const barrageRef = ref<{ add: (item: string | { text: string; color?: string; speed?: number }) => void } | null>(null)

const list = ref([{ text: '欢迎使用 SeeYouUI' }, { text: '弹幕组件来了', color: '#3c9cff' }, { text: '跨端也流畅', color: '#5ac725', speed: 1.2 }])

const samples = ['Nice!', '太棒了', '🔥', 'SeeYouUI YYDS', '再来一条']
let i = 0
const onAdd = () => {
  const text = samples[i % samples.length]
  i += 1
  barrageRef.value?.add({ text, speed: 0.9 + (i % 3) * 0.2 })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color);
  box-sizing: border-box;
}
.title {
  display: block;
  margin: 28rpx 0 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.stage {
  margin-bottom: 24rpx;
  border-radius: 16rpx;
  overflow: hidden;
  background: var(--see-bg-color-secondary, #fff);
}
</style>
