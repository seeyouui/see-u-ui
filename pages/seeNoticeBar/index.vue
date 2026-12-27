<template>
  <see-config>
    <text class="title">{{ t('noticeBar.demo.basic') }}</text>
    <view class="demo-content">
      <see-notice-bar :text="t('noticeBar.demo.longText')" />
    </view>

    <text class="title">{{ t('noticeBar.demo.type') }}</text>
    <view class="demo-content">
      <see-notice-bar :text="t('noticeBar.demo.infoText')" type="info" />
      <view class="gap" />
      <see-notice-bar :text="t('noticeBar.demo.warningText')" type="warning" />
      <view class="gap" />
      <see-notice-bar :text="t('noticeBar.demo.errorText')" type="error" />
    </view>

    <text class="title">{{ t('noticeBar.demo.closable') }}</text>
    <view class="demo-content">
      <see-notice-bar v-if="show1" :text="t('noticeBar.demo.closableText')" is-closable @on-close="show1 = false" />
    </view>

    <text class="title">{{ t('noticeBar.demo.icon') }}</text>
    <view class="demo-content">
      <see-notice-bar :text="t('noticeBar.demo.iconText')" icon="📢" />
    </view>

    <text class="title">{{ t('noticeBar.demo.noIcon') }}</text>
    <view class="demo-content">
      <see-notice-bar :text="t('noticeBar.demo.noIconText')" :is-show-icon="false" />
    </view>

    <text class="title">{{ t('noticeBar.demo.static') }}</text>
    <view class="demo-content">
      <see-notice-bar :text="t('noticeBar.demo.staticText')" :is-scrollable="false" />
    </view>

    <text class="title">{{ t('noticeBar.demo.vertical') }}</text>
    <view class="demo-content">
      <see-notice-bar vertical :messages="verticalMessages" :vertical-interval="3000" />
    </view>

    <text class="title">{{ t('noticeBar.demo.speed') }}</text>
    <view class="demo-content">
      <see-notice-bar :text="t('noticeBar.demo.speedText')" :speed="100" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/noticeBar'

const { t } = useDemoI18n('navbar.seeNoticeBar', pageMessages)

const show1 = ref(true)

const verticalMessages = [t('noticeBar.demo.msg1'), t('noticeBar.demo.msg2'), t('noticeBar.demo.msg3')]
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-section;
.gap {
  height: 16rpx;
}
</style>
