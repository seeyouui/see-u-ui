<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('orderCard.demo.pending') }}</text>
      <see-order-card shop-name="See 官方旗舰店" status="pending" order-no="20261218001" :items="items" @on-action="last = $event" />

      <text class="title">{{ t('orderCard.demo.shipped') }}</text>
      <see-order-card shop-name="See 数码专营店" status="shipped" order-no="20261217008" :items="items.slice(0, 1)" @on-action="last = $event" />

      <text class="title">{{ t('orderCard.demo.completed') }}</text>
      <see-order-card shop-name="See 官方旗舰店" status="completed" :items="items" total-price="188.00" @on-action="last = $event">
        <template #actions>
          <see-button size="small" plain @click="last = 'after-sale'">{{ t('orderCard.demo.customAction') }}</see-button>
        </template>
      </see-order-card>

      <text class="hint">{{ t('orderCard.demo.lastAction') }}: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/orderCard'

const { t } = useDemoI18n('navbar.seeOrderCard', pageMessages)

const last = ref('')
const items = [
  { title: 'See 无线蓝牙耳机', desc: '白色 / 标准版', price: 99, num: 1 },
  { title: 'See 手机支架', desc: '黑色', price: 49.5, num: 2 }
]
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-card-list($with-gap: false);
</style>
