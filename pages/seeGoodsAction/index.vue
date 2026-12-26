<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('goodsAction.demo.basic') }}</text>
      <view class="demo-card">
        <text class="hint">{{ t('goodsAction.demo.hint') }}</text>
      </view>
      <view class="spacer" />
    </view>

    <see-goods-action>
      <see-goods-action-icon icon="💬" :text="t('goodsAction.demo.chat')" @on-click="onChat" />
      <see-goods-action-icon icon="🛒" :text="t('goodsAction.demo.cart')" :badge="badge" @on-click="onCart" />
      <see-goods-action-icon icon="⭐" :text="t('goodsAction.demo.fav')" :is-dot="favDot" @on-click="onFav" />
      <see-goods-action-button type="warning" :text="t('goodsAction.demo.add')" @on-click="onAdd" />
      <see-goods-action-button type="error" :text="t('goodsAction.demo.buy')" @on-click="onBuy" />
    </see-goods-action>
    <see-toast />
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n, toast } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeGoodsAction')

const badge = ref(5)
const favDot = ref(true)

const onChat = () => toast.show({ message: t('goodsAction.demo.toastChat') })
const onCart = () => toast.show({ message: t('goodsAction.demo.toastCart') })
const onFav = () => {
  favDot.value = false
  toast.success(t('goodsAction.demo.toastFav'))
}
const onAdd = () => {
  badge.value += 1
  toast.success(t('goodsAction.demo.toastAdd'))
}
const onBuy = () => toast.success(t('goodsAction.demo.toastBuy'))
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  padding-bottom: 200rpx;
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
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
}
.hint {
  font-size: 26rpx;
  color: var(--see-text-color);
}
.spacer {
  height: 40vh;
}
</style>
