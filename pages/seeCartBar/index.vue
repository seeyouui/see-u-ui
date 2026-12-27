<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('cartBar.demo.basic') }}</text>
      <see-cart-bar
        v-model:is-checked-all="all"
        :checked-count="all ? 3 : 2"
        :total-price="all ? 198 : 148.5"
        :is-fixed="false"
        :is-safe-area="false"
        @on-checkout="last = 'checkout'"
      />

      <text class="title">{{ t('cartBar.demo.edit') }}</text>
      <see-cart-bar is-edit :checked-count="1" :is-fixed="false" :is-safe-area="false" @on-delete="last = 'delete'" />

      <text class="title">{{ t('cartBar.demo.empty') }}</text>
      <see-cart-bar :checked-count="0" :is-fixed="false" :is-safe-area="false" />

      <text class="hint">{{ t('cartBar.demo.last') }}: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/cartBar'

const { t } = useDemoI18n('navbar.seeCartBar', pageMessages)

const all = ref(false)
const last = ref('')
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-full-width-page;
.hint {
  display: block;
  margin: 24rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
