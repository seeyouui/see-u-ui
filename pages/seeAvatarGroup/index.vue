<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('avatarGroup.demo.basic') }}</text>
      <view class="card">
        <see-avatar-group :avatars="avatars" @on-click="onClick" />
      </view>
      <text v-if="last" class="hint">{{ last }}</text>

      <text class="title">{{ t('avatarGroup.demo.max') }}</text>
      <view class="card">
        <see-avatar-group :avatars="avatars" :max="3" />
      </view>

      <text class="title">{{ t('avatarGroup.demo.size') }}</text>
      <view class="card">
        <see-avatar-group :avatars="avatars.slice(0, 4)" size="large" :spacing="-24" />
      </view>

      <text class="title">{{ t('avatarGroup.demo.square') }}</text>
      <view class="card">
        <see-avatar-group :avatars="avatars.slice(0, 3)" shape="round" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { AvatarGroupItem } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeAvatarGroup')

const last = ref('')
const avatars: AvatarGroupItem[] = [
  { text: '张三', bgColor: '#07c160' },
  { text: 'Li', bgColor: '#1989fa' },
  { src: 'https://www.seeuui.cn/logo.png' },
  { text: 'AB', bgColor: '#ff976a' },
  { text: 'See', bgColor: '#7232dd' },
  { text: 'UI', bgColor: '#ee0a24' }
]

const onClick = (index: number, item: AvatarGroupItem | null) => {
  last.value = index < 0 ? t('avatarGroup.demo.overflow') : t('avatarGroup.demo.clicked') + ' #' + index + ' ' + (item?.text || item?.src || '')
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 0 80rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
  box-sizing: border-box;
}
.title {
  display: block;
  margin: 24rpx 24rpx 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.card {
  margin: 0 24rpx;
  padding: 24rpx;
  background: var(--see-bg-color, #fff);
  border-radius: 16rpx;
}
.hint {
  display: block;
  margin: 12rpx 24rpx 0;
  font-size: 24rpx;
  color: var(--see-text-color);
}
</style>
