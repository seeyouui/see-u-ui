<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('checkButton.demo.single') }}</text>
      <view class="card">
        <see-check-button v-model="single" :options="sizeOptions" is-round />
        <text class="hint">{{ t('checkButton.demo.value') }}: {{ single ?? '-' }}</text>
      </view>

      <text class="title">{{ t('checkButton.demo.multiple') }}</text>
      <view class="card">
        <see-check-button v-model="multi" :options="tagOptions" is-multiple :max="3" />
        <text class="hint">{{ t('checkButton.demo.value') }}: {{ multi.join(' / ') || '-' }}</text>
      </view>

      <text class="title">{{ t('checkButton.demo.block') }}</text>
      <view class="card">
        <see-check-button v-model="blockVal" :options="shipOptions" is-block />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/checkButton'
import type { CheckButtonOption } from '@/uni_modules/see-u-ui'

const { t } = useDemoI18n('navbar.seeCheckButton', pageMessages)

const single = ref<string | number | undefined>('m')
const multi = ref<Array<string | number>>(['vue'])
const blockVal = ref<string | number | undefined>('express')

const sizeOptions: CheckButtonOption[] = [
  { value: 's', label: 'S' },
  { value: 'm', label: 'M' },
  { value: 'l', label: 'L' },
  { value: 'xl', label: 'XL', isDisabled: true }
]

const tagOptions: CheckButtonOption[] = [
  { value: 'vue', label: 'Vue' },
  { value: 'ts', label: 'TypeScript' },
  { value: 'uni', label: 'uni-app' },
  { value: 'vite', label: 'Vite' },
  { value: 'scss', label: 'SCSS' }
]

const shipOptions: CheckButtonOption[] = [
  { value: 'express', label: '快递' },
  { value: 'same-day', label: '当日达' },
  { value: 'pickup', label: '自提' }
]
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-form-page;
</style>
