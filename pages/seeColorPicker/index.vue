<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('colorPicker.demo.basic') }}</text>
      <view class="demo-card">
        <see-color-picker v-model="color" />
        <text class="hint">{{ color }}</text>
      </view>

      <text class="title">{{ t('colorPicker.demo.alpha') }}</text>
      <view class="demo-card">
        <see-color-picker v-model="colorAlpha" is-show-alpha />
        <text class="hint">{{ colorAlpha }}</text>
      </view>

      <text class="title">{{ t('colorPicker.demo.swatches') }}</text>
      <view class="demo-card">
        <see-color-picker v-model="color2" :swatches="swatches" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/colorPicker'

const { t } = useDemoI18n('navbar.seeColorPicker', pageMessages)

const color = ref('#3c9cff')
const colorAlpha = ref('#07c160cc')
const color2 = ref('#ee0a24')
const swatches = ['#ee0a24', '#ff976a', '#ffd21e', '#07c160', '#3c9cff', '#7232dd', '#000000', '#ffffff']
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page;
@include demo-card;
.hint {
  display: block;
  margin-top: 16rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
