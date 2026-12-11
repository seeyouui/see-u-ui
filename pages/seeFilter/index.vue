<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('filter.demo.basic') }}</text>
      <view class="demo-card">
        <see-button type="primary" :title="t('filter.demo.open')" @click="show = true" />
        <text class="values">{{ t('filter.demo.values') }}: {{ JSON.stringify(values) }}</text>
      </view>

      <see-filter v-model:show="show" v-model="values" :groups="groups" @on-confirm="onConfirm" @on-reset="onReset" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { FilterGroup, FilterValues } from '@/uni_modules/see-u-ui/components/see-filter/type'

const { t } = useI18n()
useNavbarI18n('navbar.seeFilter')

const show = ref(false)
const values = ref<FilterValues>({})

const groups = computed<FilterGroup[]>(() => [
  {
    name: 'brand',
    title: t('filter.group.brand'),
    type: 'single',
    options: [
      { label: t('filter.opt.apple'), value: 'apple' },
      { label: t('filter.opt.huawei'), value: 'huawei' },
      { label: t('filter.opt.xiaomi'), value: 'xiaomi' }
    ]
  },
  {
    name: 'price',
    title: t('filter.group.price'),
    type: 'single',
    options: [
      { label: t('filter.opt.low'), value: 'low' },
      { label: t('filter.opt.mid'), value: 'mid' },
      { label: t('filter.opt.high'), value: 'high' }
    ]
  },
  {
    name: 'tag',
    title: t('filter.group.tag'),
    type: 'multiple',
    options: [
      { label: t('filter.opt.hot'), value: 'hot' },
      { label: t('filter.opt.new'), value: 'new' },
      { label: t('filter.opt.sale'), value: 'sale' }
    ]
  }
])

const onConfirm = (v: FilterValues) => {
  values.value = v
}

const onReset = (v: FilterValues) => {
  values.value = v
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
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
.values {
  font-size: 24rpx;
  color: var(--see-content-color, #606266);
  word-break: break-all;
}
</style>
