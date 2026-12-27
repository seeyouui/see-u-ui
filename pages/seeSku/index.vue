<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('sku.demo.basic') }}</text>
      <view class="demo-card">
        <see-button type="primary" :title="t('sku.demo.open')" @click="openBasic" />
        <text v-if="lastAction" class="hint">{{ t('sku.demo.last') }}: {{ lastAction }}</text>
      </view>

      <text class="title">{{ t('sku.demo.quota') }}</text>
      <view class="demo-card">
        <see-button type="primary" :title="t('sku.demo.openQuota')" @click="openQuota" />
      </view>

      <text class="title">{{ t('sku.demo.buyOnly') }}</text>
      <view class="demo-card">
        <see-button type="warning" :title="t('sku.demo.openBuyOnly')" @click="openBuyOnly" />
      </view>

      <text class="title">{{ t('sku.demo.hideSoldout') }}</text>
      <view class="demo-card">
        <see-button type="success" :title="t('sku.demo.openHideSoldout')" @click="openHideSoldout" />
      </view>
    </view>

    <see-sku
      v-model:show="show"
      v-model="selected"
      v-model:num="num"
      :goods="goods"
      :sku-tree="skuTree"
      :sku-list="skuList"
      :quota="quota"
      :is-show-add-cart="isShowAddCart"
      :is-hide-soldout="isHideSoldout"
      :add-cart-text="t('sku.demo.addCart')"
      :buy-text="t('sku.demo.buyNow')"
      @on-select="onSelect"
      @on-add-cart="onAddCart"
      @on-buy="onBuy"
      @on-overlimit="onOverlimit"
    />
    <see-toast />
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { toast } from '@/uni_modules/see-u-ui'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/sku'
import type { SeeSkuSelectedDetail } from '@/uni_modules/see-u-ui'
import { createDemoSku } from '../demoSku'

const { t } = useDemoI18n('navbar.seeSku', pageMessages)

const show = ref(false)
const selected = ref<Array<string | number | null>>([])
const num = ref(1)
const lastAction = ref('')
const quota = ref(0)
const isShowAddCart = ref(true)
const isHideSoldout = ref(false)

const goods = {
  title: 'SeeYouUI 周边 T 恤',
  picture: 'https://www.seeuui.cn/logo.png',
  price: 89,
  originPrice: 129
}

const { skuTree, skuList, summarize } = createDemoSku()

const resetSelection = () => {
  selected.value = []
  num.value = 1
}

const openBasic = () => {
  quota.value = 0
  isShowAddCart.value = true
  isHideSoldout.value = false
  resetSelection()
  show.value = true
}

const openQuota = () => {
  quota.value = 3
  isShowAddCart.value = true
  isHideSoldout.value = false
  resetSelection()
  show.value = true
}

const openBuyOnly = () => {
  quota.value = 0
  isShowAddCart.value = false
  isHideSoldout.value = false
  resetSelection()
  show.value = true
}

const openHideSoldout = () => {
  quota.value = 0
  isShowAddCart.value = true
  isHideSoldout.value = true
  resetSelection()
  show.value = true
}

const onSelect = (detail: SeeSkuSelectedDetail) => {
  lastAction.value = 'select ' + summarize(detail)
}

const onAddCart = (detail: SeeSkuSelectedDetail) => {
  lastAction.value = 'cart ' + summarize(detail)
  show.value = false
  toast.success(t('sku.demo.toastCart'))
}

const onBuy = (detail: SeeSkuSelectedDetail) => {
  lastAction.value = 'buy ' + summarize(detail)
  show.value = false
  toast.success(t('sku.demo.toastBuy'))
}

const onOverlimit = (type: 'min' | 'max') => {
  toast.show({
    message: type === 'min' ? t('sku.demo.toastMin') : t('sku.demo.toastMax')
  })
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-inset-page;
.demo-card {
  margin: 0 24rpx;
  padding: 24rpx;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
}
.hint {
  display: block;
  margin-top: 16rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
