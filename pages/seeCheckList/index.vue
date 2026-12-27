<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('checkList.demo.multiple') }}</text>
      <see-check-list v-model="multi" :title="t('checkList.demo.fruits')" :options="fruitOptions" />

      <text class="title">{{ t('checkList.demo.single') }}</text>
      <see-check-list v-model="city" :multiple="false" is-inset :title="t('checkList.demo.city')" :options="cityOptions" />

      <text class="title">{{ t('checkList.demo.max') }}</text>
      <see-check-list v-model="limited" :max="2" :options="fruitOptions" />

      <text class="title">{{ t('checkList.demo.disabled') }}</text>
      <see-check-list v-model="withDisabled" :options="disabledOptions" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/checkList'

const { t } = useDemoI18n('navbar.seeCheckList', pageMessages)

const multi = ref<(string | number)[]>([1])
const city = ref<string | number>('sh')
const limited = ref<(string | number)[]>([])
const withDisabled = ref<(string | number)[]>([1])

const fruitOptions = computed(() => [
  { value: 1, title: t('checkList.demo.apple') },
  { value: 2, title: t('checkList.demo.banana') },
  { value: 3, title: t('checkList.demo.orange') },
  { value: 4, title: t('checkList.demo.grape') }
])

const cityOptions = computed(() => [
  { value: 'sh', title: t('checkList.demo.shanghai') },
  { value: 'bj', title: t('checkList.demo.beijing') },
  { value: 'gz', title: t('checkList.demo.guangzhou') }
])

const disabledOptions = computed(() => [
  { value: 1, title: t('checkList.demo.apple') },
  { value: 2, title: t('checkList.demo.banana'), isDisabled: true, label: t('checkList.demo.soldOut') },
  { value: 3, title: t('checkList.demo.orange') }
])
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 0 48rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.title {
  display: block;
  margin: 28rpx 30rpx 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
</style>
