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
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/shareSheet'
import type { ShareSheetOption } from '@/uni_modules/see-u-ui'

const { t } = useDemoI18n('navbar.seeShareSheet', pageMessages)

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
@import '../_demo.scss';

@include demo-page;
@include demo-card;
.hint {
  display: block;
  margin-top: 20rpx;
  font-size: 26rpx;
  color: var(--see-text-color);
}
</style>
