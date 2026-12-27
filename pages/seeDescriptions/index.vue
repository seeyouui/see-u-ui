<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('descriptions.demo.basic') }}</text>
      <see-descriptions :title="t('descriptions.demo.userTitle')" :items="basicItems" />

      <text class="title">{{ t('descriptions.demo.bordered') }}</text>
      <see-descriptions bordered :column="2" :items="orderItems" />

      <text class="title">{{ t('descriptions.demo.vertical') }}</text>
      <see-descriptions layout="vertical" :items="basicItems" />

      <text class="title">{{ t('descriptions.demo.slot') }}</text>
      <see-descriptions :title="t('descriptions.demo.slotTitle')" :items="slotItems">
        <template #extra>
          <text class="link">{{ t('descriptions.demo.edit') }}</text>
        </template>
        <template #item="{ item }">
          <text :class="{ accent: item.key === 'status' }">{{ item.value }}</text>
        </template>
      </see-descriptions>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/descriptions'

const { t } = useDemoI18n('navbar.seeDescriptions', pageMessages)

const basicItems = computed(() => [
  { label: t('descriptions.demo.name'), value: t('descriptions.demo.nameValue') },
  { label: t('descriptions.demo.phone'), value: '138****0000' },
  { label: t('descriptions.demo.city'), value: t('descriptions.demo.cityValue'), span: 1 }
])

const orderItems = computed(() => [
  { label: t('descriptions.demo.orderId'), value: 'SO20261212001' },
  { label: t('descriptions.demo.amount'), value: '¥199.00' },
  { label: t('descriptions.demo.express'), value: t('descriptions.demo.expressValue') },
  { label: t('descriptions.demo.address'), value: t('descriptions.demo.addressValue'), span: 2 }
])

const slotItems = computed(() => [
  { key: 'status', label: t('descriptions.demo.status'), value: t('descriptions.demo.statusValue') },
  { label: t('descriptions.demo.remark'), value: t('descriptions.demo.remarkValue') }
])
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 24rpx 48rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.title {
  display: block;
  margin: 28rpx 0 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.link {
  color: var(--see-primary);
  font-size: 26rpx;
}
.accent {
  color: var(--see-success);
  font-weight: 600;
}
</style>
