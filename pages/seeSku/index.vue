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
import { useI18n, useNavbarI18n, toast } from '@/uni_modules/see-u-ui'
import type { SeeSkuSelectedDetail } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeSku')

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

const skuTree = [
  {
    name: '颜色',
    key: 'color',
    values: [
      { id: 'c1', name: '白色', imgUrl: 'https://www.seeuui.cn/logo.png' },
      { id: 'c2', name: '黑色', imgUrl: 'https://www.seeuui.cn/favicon.ico' }
    ]
  },
  {
    name: '尺码',
    key: 'size',
    values: [
      { id: 's1', name: 'S' },
      { id: 's2', name: 'M' },
      { id: 's3', name: 'L' }
    ]
  }
]

const skuList = [
  { id: 1, price: 89, stock: 12, specs: { color: 'c1', size: 's1' } },
  { id: 2, price: 89, stock: 0, specs: { color: 'c1', size: 's2' } },
  { id: 3, price: 99, stock: 5, specs: { color: 'c1', size: 's3' }, originPrice: 129 },
  { id: 4, price: 89, stock: 8, specs: { color: 'c2', size: 's1' } },
  { id: 5, price: 95, stock: 3, specs: { color: 'c2', size: 's2' } },
  { id: 6, price: 109, stock: 1, specs: { color: 'c2', size: 's3' }, originPrice: 149 }
]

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

const summarize = (detail: SeeSkuSelectedDetail) => {
  const sku = detail.sku
  return (sku ? 'sku#' + sku.id + ' x' + detail.num : 'incomplete') + ' @' + (sku?.price ?? '-')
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
.page {
  min-height: 100vh;
  padding: 24rpx 0 80rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
  box-sizing: border-box;
}
.title {
  display: block;
  margin: 24rpx 24rpx 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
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
