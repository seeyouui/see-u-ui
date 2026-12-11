<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('shareSheet.demo.basic') }}</text>
      <view class="demo-card">
        <see-button type="primary" :title="t('shareSheet.demo.open')" @click="show = true" />
        <text v-if="last" class="hint">{{ t('shareSheet.demo.selected') }}: {{ last }}</text>
      </view>

      <see-share-sheet
        v-model:show="show"
        :title="t('shareSheet.demo.title')"
        :description="t('shareSheet.demo.desc')"
        :options="options"
        @on-select="onSelect"
      />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { ShareSheetOption } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeShareSheet')

const show = ref(false)
const last = ref('')

const options = computed<ShareSheetOption[]>(() => [
  { name: t('shareSheet.demo.wechat'), icon: '💬', value: 'wechat' },
  { name: t('shareSheet.demo.moments'), icon: '🌐', value: 'moments' },
  { name: t('shareSheet.demo.weibo'), icon: '📣', value: 'weibo' },
  { name: t('shareSheet.demo.qq'), icon: '🐧', value: 'qq' },
  { name: t('shareSheet.demo.link'), icon: '🔗', value: 'link' },
  { name: t('shareSheet.demo.poster'), icon: '🖼️', value: 'poster', isDisabled: true }
])

const onSelect = (opt: ShareSheetOption) => {
  last.value = opt.name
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
.hint {
  display: block;
  margin-top: 20rpx;
  font-size: 26rpx;
  color: var(--see-text-color);
}
</style>
