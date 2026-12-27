<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('textEllipsis.demo.basic') }}</text>
      <view class="demo-card">
        <see-text-ellipsis
          :content="t('textEllipsis.demo.sample')"
          :expand-text="t('textEllipsis.demo.expand')"
          :collapse-text="t('textEllipsis.demo.collapse')"
        />
      </view>

      <text class="title">{{ t('textEllipsis.demo.rows') }}</text>
      <view class="demo-card">
        <see-text-ellipsis
          :rows="3"
          :content="t('textEllipsis.demo.sample')"
          :expand-text="t('textEllipsis.demo.expand')"
          :collapse-text="t('textEllipsis.demo.collapse')"
        />
      </view>

      <text class="title">{{ t('textEllipsis.demo.position') }}</text>
      <view class="demo-card">
        <text class="hint">{{ t('textEllipsis.demo.start') }}</text>
        <see-text-ellipsis position="start" :content="t('textEllipsis.demo.sample')" :is-expandable="false" />
        <text class="hint">{{ t('textEllipsis.demo.middle') }}</text>
        <see-text-ellipsis position="middle" :content="t('textEllipsis.demo.sample')" :is-expandable="false" />
        <text class="hint">{{ t('textEllipsis.demo.end') }}</text>
        <see-text-ellipsis position="end" :content="t('textEllipsis.demo.sample')" :is-expandable="false" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/textEllipsis'

const { t } = useDemoI18n('navbar.seeTextEllipsis', pageMessages)
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page;
@include demo-card;
.hint {
  display: block;
  margin: 16rpx 0 8rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
