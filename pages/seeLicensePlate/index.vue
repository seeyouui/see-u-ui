<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('licensePlate.demo.basic') }}</text>
      <see-license-plate v-model="plate" is-active :active-index="active" @on-cell-click="active = $event" />
      <view class="keys">
        <see-button v-for="k in keys" :key="k" size="small" @click="append(k)">{{ k }}</see-button>
        <see-button size="small" @click="backspace">&#9003;</see-button>
      </view>
      <text class="hint">{{ t('licensePlate.demo.value') }}: {{ plate || '-' }}</text>

      <text class="title">{{ t('licensePlate.demo.newEnergy') }}</text>
      <see-license-plate v-model="plate2" v-model:is-new-energy="newEnergy" is-new-energy-toggle />
      <text class="hint">{{ t('licensePlate.demo.value') }}: {{ plate2 || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeLicensePlate')

const plate = ref('沪A')
const active = ref(2)
const plate2 = ref('京AD12345')
const newEnergy = ref(true)
const keys = ['沪', 'A', '1', '2', '3']

const append = (k: string) => {
  if (plate.value.length >= 7) return
  plate.value += k
  active.value = plate.value.length
}
const backspace = () => {
  plate.value = plate.value.slice(0, -1)
  active.value = plate.value.length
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
  margin: 28rpx 0 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.keys {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 16rpx;
}
.hint {
  display: block;
  margin-top: 16rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
