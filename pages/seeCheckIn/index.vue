<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('checkIn.demo.pending') }}</text>
      <see-check-in :streak="2" :days="pendingDays" :tip="t('checkIn.demo.tip')" @on-check-in="onCheckIn" />

      <text class="title">{{ t('checkIn.demo.done') }}</text>
      <see-check-in :streak="3" :days="doneDays" is-checked-today />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/checkIn'

const { t } = useDemoI18n('navbar.seeCheckIn', pageMessages)

const last = ref('')
const onCheckIn = () => {
  last.value = 'checkIn'
}

const labels = computed(() => ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((key) => t('checkIn.demo.' + key)))

const pendingDays = computed(() =>
  labels.value.map((label, index) => ({
    label,
    isChecked: index < 2,
    isToday: index === 2,
    reward: index >= 2 ? '+' + (index + 1) : ''
  }))
)

const doneDays = computed(() =>
  labels.value.map((label, index) => ({
    label,
    isChecked: index < 3,
    isToday: index === 2,
    reward: index >= 3 ? '+' + (index + 1) : ''
  }))
)
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-card-list($with-gap: false);
</style>
