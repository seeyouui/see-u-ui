<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('breadcrumb.demo.basic') }}</text>
      <view class="demo-card">
        <see-breadcrumb :items="basicItems" @on-click="onClick" />
      </view>

      <text class="title">{{ t('breadcrumb.demo.separator') }}</text>
      <view class="demo-card">
        <see-breadcrumb separator=">" :items="basicItems" />
      </view>

      <text class="title">{{ t('breadcrumb.demo.collapse') }}</text>
      <view class="demo-card">
        <see-breadcrumb :max-count="4" :items="longItems" />
      </view>

      <text class="title">{{ t('breadcrumb.demo.sizes') }}</text>
      <view class="demo-card col">
        <see-breadcrumb size="small" :items="basicItems" />
        <see-breadcrumb size="default" :items="basicItems" />
        <see-breadcrumb size="large" :items="basicItems" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/breadcrumb'
import type { BreadcrumbItem } from '@/uni_modules/see-u-ui'

const { t } = useDemoI18n('navbar.seeBreadcrumb', pageMessages)

const basicItems = ref<BreadcrumbItem[]>([{ text: '首页', to: '/pages/index/index' }, { text: '组件' }, { text: 'Breadcrumb' }])

const longItems = ref<BreadcrumbItem[]>([
  { text: '首页', to: '/pages/index/index' },
  { text: '一级' },
  { text: '二级' },
  { text: '三级' },
  { text: '四级' },
  { text: '当前页' }
])

const onClick = (payload: { item: BreadcrumbItem; index: number }) => {
  console.log('breadcrumb click', payload)
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page;
@include demo-card;
.col {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
</style>
