<template>
  <see-config>
    <view class="container">
      <text class="title">{{ t('link.demo.basic') }}</text>
      <view class="content">
        <see-link :text="t('link.demo.docLink')" type="primary" href="https://www.baidu.com" />
        <view class="gap-12"></view>
        <see-link :text="t('link.demo.customColor')" color="#52f7bd" href="https://www.baidu.com" />
      </view>
      <text class="title">{{ t('link.demo.theme') }}</text>
      <view class="content">
        <see-link :text="t('link.demo.poemTitle')" type="" href="https://www.baidu.com" />
        <view class="gap-12"></view>
        <see-link :text="t('link.demo.poemLine1')" type="primary" href="https://www.baidu.com" />
        <view class="gap-12"></view>
        <see-link :text="t('link.demo.poemLine2')" type="error" href="https://www.baidu.com" />
        <view class="gap-12"></view>
        <see-link :text="t('link.demo.poemLine3')" type="warning" href="https://www.baidu.com" />
        <view class="gap-12"></view>
        <see-link :text="t('link.demo.poemLine4')" type="success" href="https://www.baidu.com" />
      </view>
      <text class="title">{{ t('link.demo.underline') }}</text>
      <view class="content">
        <see-link :text="t('link.demo.starRequest')" is-line type="primary" href="https://www.baidu.com" />
        <view class="gap-12"></view>
        <see-link :text="t('link.demo.customLineColor')" is-line line-color="#52f7bd" type="primary" href="https://www.baidu.com" />
      </view>

      <text class="title">{{ t('link.demo.protocols') }}</text>
      <view class="content">
        <see-link :text="t('link.demo.tel')" type="success" href="tel:10086" />
        <view class="gap-12"></view>
        <see-link :text="t('link.demo.mail')" type="warning" href="mailto:hi@seeuui.cn" />
      </view>
      <text class="title">{{ t('link.demo.size') }}</text>
      <view class="content">
        <see-link text="14px" type="primary" :size="14" href="https://www.seeuui.cn" />
        <view class="gap-12"></view>
        <see-link text="18px" type="primary" :size="18" href="https://www.seeuui.cn" />
        <view class="gap-12"></view>
        <see-link text="22px" type="primary" :size="22" href="https://www.seeuui.cn" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/link'

const { t } = useDemoI18n('navbar.link', pageMessages)
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

.gap-12 {
  width: 100%;
  height: 12px;
}
@include demo-container {
  .content {
    margin-top: 6px;
    margin-bottom: 24px;
  }
}
</style>
