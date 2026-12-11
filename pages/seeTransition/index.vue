<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('transition.demo.basic') }}</text>
      <view class="demo-card">
        <see-button type="primary" size="small" @click="show = !show">{{ t('transition.demo.toggle') }}</see-button>
        <see-transition :show="show" name="fade" class="block">
          <view class="box">{{ t('transition.demo.content') }} · fade</view>
        </see-transition>
      </view>

      <text class="title">{{ t('transition.demo.names') }}</text>
      <view class="demo-card">
        <view class="row">
          <see-button v-for="n in names" :key="n" size="mini" :type="active === n ? 'primary' : 'info'" @click="play(n)">
            {{ n }}
          </see-button>
        </view>
        <see-transition :show="panel" :name="active" :duration="280">
          <view class="box box--accent">{{ active }}</view>
        </see-transition>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { TransitionName } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeTransition')

const show = ref(true)
const panel = ref(true)
const names: TransitionName[] = ['fade', 'fade-up', 'fade-down', 'slide-up', 'slide-down', 'zoom', 'zoom-fade']
const active = ref<TransitionName>('fade-up')

const play = (n: TransitionName) => {
  active.value = n
  panel.value = false
  setTimeout(() => {
    panel.value = true
  }, 40)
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
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 24rpx;
}
.box {
  margin-top: 24rpx;
  padding: 32rpx;
  border-radius: 12rpx;
  background: var(--see-primary-light, rgba(60, 156, 255, 0.12));
  color: var(--see-text-color, #303133);
  text-align: center;
}
.box--accent {
  background: var(--see-primary, #3c9cff);
  color: #fff;
}
.block {
  display: block;
}
</style>
