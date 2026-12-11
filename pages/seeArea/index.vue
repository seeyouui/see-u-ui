<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('area.demo.basic') }}</text>
      <view class="demo-card" @tap="show = true">
        <text class="label">{{ t('area.demo.chosen') }}</text>
        <text class="value">{{ address || t('area.demo.placeholder') }}</text>
      </view>
      <see-button :title="t('area.demo.open')" type="primary" @click="show = true" />
    </view>

    <see-area v-model:show="show" v-model="codes" :options="options" :title="t('area.demo.title')" @on-confirm="onConfirm" />
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { AreaOption, AreaResult } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeArea')

const show = ref(false)
const codes = ref<(string | number)[]>([])
const address = ref('')

const options = ref<AreaOption[]>([
  {
    text: '浙江省',
    value: '33',
    children: [
      {
        text: '杭州市',
        value: '3301',
        children: [
          { text: '西湖区', value: '330106' },
          { text: '余杭区', value: '330110' }
        ]
      },
      {
        text: '宁波市',
        value: '3302',
        children: [{ text: '海曙区', value: '330203' }]
      }
    ]
  },
  {
    text: '北京市',
    value: '11',
    children: [
      {
        text: '北京市',
        value: '1101',
        children: [{ text: '朝阳区', value: '110105' }]
      }
    ]
  }
])

const onConfirm = (result: AreaResult) => {
  address.value = result.address
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color);
  box-sizing: border-box;
}
.title {
  display: block;
  margin: 28rpx 0 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.demo-card {
  padding: 24rpx;
  margin-bottom: 24rpx;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
}
.label {
  display: block;
  font-size: 24rpx;
  color: var(--see-tips-color);
  margin-bottom: 8rpx;
}
.value {
  font-size: 28rpx;
  color: var(--see-text-color);
}
</style>
