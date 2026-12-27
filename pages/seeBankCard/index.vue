<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('bankCard.demo.basic') }}</text>
      <see-bank-card bank-name="SeeYou Bank" card-number="6222021234567890" card-type="debit" holder-name="MIKE GAO" @on-click="onPick('a')" />

      <text class="title">{{ t('bankCard.demo.selected') }}</text>
      <see-bank-card
        bank-name="Ocean Pay"
        card-number="6228480402564890018"
        card-type="credit"
        is-selected
        background="linear-gradient(135deg, #f6d365 0%, #fda085 100%)"
        @on-click="onPick('b')"
      />

      <text class="title">{{ t('bankCard.demo.full') }}</text>
      <see-bank-card bank-name="SeeYou Bank" card-number="6222021234567890" :is-masked="false" card-type="savings" />
      <text class="hint">picked: {{ picked || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/bankCard'

const { t } = useDemoI18n('navbar.seeBankCard', pageMessages)

const picked = ref('')
const onPick = (id: string) => {
  picked.value = id
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color);
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.title {
  display: block;
  margin: 20rpx 0 4rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.hint {
  margin-top: 12rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
