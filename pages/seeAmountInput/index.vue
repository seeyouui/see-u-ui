<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('amountInput.demo.basic') }}</text>
      <view class="card">
        <see-amount-input v-model="amount1" is-clearable />
        <text class="hint">{{ t('amountInput.demo.value') }}: {{ amount1 || '-' }}</text>
      </view>

      <text class="title">{{ t('amountInput.demo.max') }}</text>
      <view class="card">
        <see-amount-input v-model="amount2" currency="$" :max="99.99" :decimals="2" />
        <text class="hint">{{ t('amountInput.demo.value') }}: {{ amount2 || '-' }}</text>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/amountInput'

const { t } = useDemoI18n('navbar.seeAmountInput', pageMessages)

const amount1 = ref('12.5')
const amount2 = ref('')
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-form-page;
</style>
