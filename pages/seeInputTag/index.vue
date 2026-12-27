<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('inputTag.demo.basic') }}</text>
      <view class="card">
        <see-input-tag v-model="tags1" is-clearable />
        <text class="hint">{{ t('inputTag.demo.current') }}: {{ tags1.join(' / ') || '-' }}</text>
      </view>

      <text class="title">{{ t('inputTag.demo.suggestions') }}</text>
      <view class="card">
        <see-input-tag v-model="tags2" :max="4" :suggestions="['Vue3', 'TypeScript', 'uni-app', 'SCSS', 'Vite']" />
      </view>

      <text class="title">{{ t('inputTag.demo.types') }}</text>
      <view class="card">
        <see-input-tag v-model="tags3" tag-type="success" size="small" />
        <see-input-tag v-model="tags4" tag-type="warning" size="large" />
      </view>

      <text class="title">{{ t('inputTag.demo.disabled') }}</text>
      <view class="card">
        <see-input-tag :model-value="['Readonly']" is-readonly />
        <see-input-tag :model-value="['Disabled']" is-disabled />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/inputTag'

const { t } = useDemoI18n('navbar.seeInputTag', pageMessages)

const tags1 = ref(['Vue', 'uni-app'])
const tags2 = ref(['Vue3'])
const tags3 = ref(['Small', 'Success'])
const tags4 = ref(['Large', 'Warning'])
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-form-page;
</style>
