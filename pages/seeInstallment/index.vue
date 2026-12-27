<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('installment.demo.basic') }}</text>
      <see-installment v-model="periods" :amount="1200" :plans="plans" @on-change="onChange" @on-confirm="last = 'confirm ' + $event" />

      <text class="title">{{ t('installment.demo.rate') }}</text>
      <see-installment :amount="999" :fee-rate="0.02" :plans="ratePlans" />

      <text class="title">{{ t('installment.demo.disabled') }}</text>
      <see-installment :amount="600" :model-value="6" is-disabled />

      <text class="hint">selected: {{ periods }} / last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/installment'

const { t } = useDemoI18n('navbar.seeInstallment', pageMessages)

const periods = ref(3)
const last = ref('')
const plans = [{ periods: 3 }, { periods: 6, feeRate: 0.045 }, { periods: 12, feeRate: 0.075 }, { periods: 24, feeRate: 0.12, label: '低月供' }]
const ratePlans = [{ periods: 3 }, { periods: 6 }, { periods: 12 }]

const onChange = (value: number) => {
  last.value = 'change ' + value
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-card-list($with-gap: false);
</style>
