<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('footer.demo.basic') }}</text>
      <view class="card">
        <see-footer :copyright="t('footer.demo.copyright')" />
      </view>

      <text class="title">{{ t('footer.demo.links') }}</text>
      <view class="card">
        <see-footer :copyright="t('footer.demo.copyright')" :links="links" @on-click-link="onClickLink" />
      </view>

      <text class="title">{{ t('footer.demo.extra') }}</text>
      <view class="card">
        <see-footer
          :copyright="t('footer.demo.copyright')"
          :extra="t('footer.demo.beian')"
          :links="links"
          background="var(--see-bg-color-secondary, #f7f8fa)"
        />
      </view>

      <text class="title">{{ t('footer.demo.fixed') }}</text>
      <text class="hint">{{ t('footer.demo.openFixed') }}</text>
      <view class="spacer" />

      <see-footer
        :is-fixed="true"
        :copyright="t('footer.demo.copyright')"
        :extra="t('footer.demo.beian')"
        :links="links"
        background="var(--see-bg-color)"
      />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/footer'

const { t } = useDemoI18n('navbar.seeFooter', pageMessages)

const links = computed(() => [
  { text: t('footer.demo.docs'), url: 'https://www.seeuui.cn' },
  { text: t('footer.demo.github'), url: 'https://github.com/seeyouui/see-u-ui' },
  { text: t('footer.demo.about'), url: '/pages/index/index' },
  { text: t('footer.demo.disabled'), isDisabled: true }
])

const onClickLink = () => {
  // demo sink
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 24rpx 200rpx;
  background: var(--see-bg-color);
}
.title {
  display: block;
  margin: 28rpx 0 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.hint {
  display: block;
  margin-bottom: 12rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
.card {
  border: 1px solid var(--see-border-four-color);
  border-radius: 16rpx;
  overflow: hidden;
}
.spacer {
  height: 60vh;
}
</style>
