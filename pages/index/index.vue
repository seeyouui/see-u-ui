<template>
  <see-config>
    <view class="content">
      <view class="content-detail">
        <view class="logo">
          <image src="/static/logo.png" alt="see-u-ui Logo" mode="heightFix"></image>
        </view>
        <view class="detail-text">
          <view class="title">SeeYouUI 1.3.3</view>
          <view class="subtitle">{{ t('home.subtitle') }}</view>
        </view>
      </view>
      <view class="content-detail">
        <text class="subtitle">
          {{ t('home.description') }}
        </text>
      </view>
      <view v-for="(item, index) in list" :key="index" class="list">
        <view class="list-title">
          <text>{{ t(item.titleKey) }}</text>
        </view>
        <view
          v-for="(val, key) in item.componentsList"
          :key="key"
          class="list-item"
          :style="key === 0 && 'border-top: 1px var(--see-border-four-color) solid'"
          @tap="clickItem(val.url)"
        >
          <text class="list-item-text">{{ locale === 'zh-CN' ? val.title : val.en }}</text>
        </view>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useDemoTabBar } from '../useDemoTabBar'
import { useDemoI18n } from '@/locale-demo/runtime'
import list from './catalog'
import pageMessages from '@/locale-demo/messages/home'

const { t, locale } = useDemoI18n('navbar.index', pageMessages)
useDemoTabBar(locale, t)

const clickItem = (url: string) => uni.navigateTo({ url })
</script>

<style lang="scss" scoped>
.content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: var(--see-bg-color);
}

.content-detail {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 0 24px;
  padding-top: 0;
  box-sizing: border-box;
}

.detail-text {
  margin-left: 24px;
  height: 100%;
  display: flex;
  justify-content: flex-start;
  flex-direction: column;
}

.title {
  font-size: 24px;
  font-weight: bold;
  color: var(--see-main-color);
}

.logo {
  height: 88px;
  margin-top: 12px;
  margin-bottom: 12px;
  image {
    width: 100%;
    height: 100%;
  }
}

.subtitle {
  font-size: 14px;
  color: var(--see-tips-color);
}

.list {
  width: 100%;
  box-sizing: border-box;
}

.list-title {
  font-size: 15px;
  color: var(--see-info-dark);
  padding: 12px 24px;
}

.list-item {
  width: 100%;
  padding: 12px 24px;
  box-sizing: border-box;
  border-bottom: 1px var(--see-border-four-color) solid;
}

.list-item-text {
  color: var(--see-main-color);
}
</style>
