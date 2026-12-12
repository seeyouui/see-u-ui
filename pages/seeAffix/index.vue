<template>
  <see-config>
    <text class="title">{{ t('affix.demo.top') }}</text>
    <view class="demo-content">
      <view class="hint-box">
        <text>{{ t('affix.demo.scrollHint') }}</text>
      </view>
      <see-affix>
        <view class="bar bar--primary">
          <text class="bar-text">{{ t('affix.demo.topContent') }}</text>
        </view>
      </see-affix>
      <view class="long">
        <text>{{ t('affix.demo.longContent') }}</text>
      </view>
    </view>

    <text class="title">{{ t('affix.demo.offsetTop') }}</text>
    <view class="demo-content">
      <view class="hint-box">
        <text>{{ t('affix.demo.offsetHint') }}</text>
      </view>
      <see-affix :offset-top="80">
        <view class="bar bar--success">
          <text class="bar-text">{{ t('affix.demo.offsetValue') }}</text>
        </view>
      </see-affix>
      <view class="long">
        <text>{{ t('affix.demo.longContent') }}</text>
      </view>
    </view>

    <text class="title">{{ t('affix.demo.bottom') }}</text>
    <view class="demo-content">
      <view class="hint-box">
        <text>{{ t('affix.demo.bottomHint') }}</text>
      </view>
      <view class="long long--short">
        <text>{{ t('affix.demo.longContent') }}</text>
      </view>
      <see-affix :offset-bottom="0">
        <view class="bar bar--warning">
          <text class="bar-text">{{ t('affix.demo.bottomContent') }}</text>
        </view>
      </see-affix>
      <view class="long">
        <text>{{ t('affix.demo.longContent') }}</text>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeAffix')
</script>

<style lang="scss" scoped>
.title {
  display: block;
  padding: 20rpx 30rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.demo-content {
  padding: 0 30rpx 30rpx;
}
.hint-box {
  height: 160rpx;
  background: var(--see-info);
  display: flex;
  align-items: center;
  justify-content: center;
}
.bar {
  padding: 20rpx;
}
.bar--primary {
  background: var(--see-primary);
}
.bar--success {
  background: var(--see-success);
}
.bar--warning {
  background: var(--see-warning);
}
.bar-text {
  color: #fff;
  font-size: 28rpx;
}
.long {
  min-height: 120vh;
  padding: 24rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
  color: var(--see-tips-color);
  font-size: 26rpx;
  line-height: 1.6;
}
.long--short {
  min-height: 40vh;
}
</style>
