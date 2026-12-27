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
import { toast } from '@/uni_modules/see-u-ui'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/goodsAction'

const { t } = useDemoI18n('navbar.seeGoodsAction', pageMessages)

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
@import '../_demo.scss';

@include demo-bottom-bar;
</style>
