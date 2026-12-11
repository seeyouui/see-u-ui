<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('treeSelect.demo.basic') }}</text>
      <view class="demo-card">
        <see-tree-select v-model="activeId" v-model:main-active-index="mainIndex" :items="items" height="520rpx" />
        <text class="hint">{{ t('treeSelect.demo.selected') }}: {{ activeId }}</text>
      </view>

      <text class="title">{{ t('treeSelect.demo.multiple') }}</text>
      <view class="demo-card">
        <see-tree-select v-model="activeIds" v-model:main-active-index="mainIndex2" :items="items" :is-multiple="true" :max="3" height="520rpx" />
        <text class="hint">{{ t('treeSelect.demo.selected') }}: {{ activeIds.join(', ') }}</text>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { TreeSelectItem } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeTreeSelect')

const items: TreeSelectItem[] = [
  {
    title: '浙江',
    children: [
      { id: 1, title: '杭州' },
      { id: 2, title: '温州' },
      { id: 3, title: '宁波', isDisabled: true },
      { id: 4, title: '义乌' }
    ]
  },
  {
    title: '江苏',
    children: [
      { id: 5, title: '南京' },
      { id: 6, title: '无锡' },
      { id: 7, title: '徐州' }
    ]
  },
  {
    title: '福建',
    badge: 3,
    children: [
      { id: 8, title: '福州' },
      { id: 9, title: '厦门' }
    ]
  }
]

const activeId = ref<number | string>(1)
const activeIds = ref<Array<number | string>>([1, 5])
const mainIndex = ref(0)
const mainIndex2 = ref(0)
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
  padding: 0;
  overflow: hidden;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
}
.hint {
  display: block;
  padding: 20rpx 24rpx;
  font-size: 26rpx;
  color: var(--see-text-color);
}
</style>
