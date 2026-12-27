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
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/barrage'

const { t } = useDemoI18n('navbar.seeBarrage', pageMessages)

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
@import '../_demo.scss';

@include demo-page($border-box: true);
.stage {
  margin-bottom: 24rpx;
  border-radius: 16rpx;
  overflow: hidden;
  background: var(--see-bg-color-secondary, #fff);
}
</style>
