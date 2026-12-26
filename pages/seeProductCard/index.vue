<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('productCard.demo.basic') }}</text>
      <view class="demo-card">
        <see-product-card
          :title="goods.title"
          :desc="goods.desc"
          :thumb="goods.thumb"
          :price="displayPrice"
          :origin-price="displayOrigin"
          :num="num"
          :tags="goods.tags"
          @on-click="openSku"
        />
      </view>

      <text class="title">{{ t('productCard.demo.footer') }}</text>
      <view class="demo-card">
        <see-product-card
          title="组件库贴纸套装"
          desc="防水耐晒"
          thumb="https://www.seeuui.cn/favicon.ico"
          :price="19.9"
          :origin-price="29.9"
          num="x1"
          :tags="[t('productCard.demo.tagNew')]"
          @on-click="onPlainClick"
        >
          <template #footer>
            <text class="footer">{{ t('productCard.demo.footerHint') }}</text>
          </template>
        </see-product-card>
      </view>

      <text class="title">{{ t('productCard.demo.readonly') }}</text>
      <view class="demo-card">
        <see-product-card
          title="只读展示卡"
          desc="isClickable=false"
          :price="59"
          currency="$"
          :num="3"
          :tags="[t('productCard.demo.tagShip')]"
          :is-clickable="false"
        />
      </view>

      <text class="title">{{ t('productCard.demo.linked') }}</text>
      <view class="demo-card">
        <see-product-card
          :title="goods.title"
          :desc="skuDesc"
          :thumb="displayThumb"
          :price="displayPrice"
          :origin-price="displayOrigin"
          :num="num"
          :tags="goods.tags"
          @on-click="openSku"
        />
        <text v-if="lastAction" class="hint">{{ t('productCard.demo.last') }}: {{ lastAction }}</text>
      </view>
    </view>

    <see-sku
      v-model:show="showSku"
      v-model="selected"
      v-model:num="num"
      :goods="skuGoods"
      :sku-tree="skuTree"
      :sku-list="skuList"
      :quota="5"
      @on-select="onSelect"
      @on-add-cart="onAddCart"
      @on-buy="onBuy"
    />
    <see-toast />
  </see-config>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n, useNavbarI18n, toast } from '@/uni_modules/see-u-ui'
import type { SeeSkuSelectedDetail, SeeSkuTreeItem, SeeSkuListItem } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeProductCard')

const showSku = ref(false)
const selected = ref<Array<string | number | null>>([])
const num = ref(1)
const lastAction = ref('')
const activeSku = ref<SeeSkuSelectedDetail['sku']>(null)

const goods = {
  title: 'SeeYouUI 周边 T 恤',
  desc: '纯棉 / 多色可选',
  thumb: 'https://www.seeuui.cn/logo.png',
  tags: ['包邮', '热销'],
  price: 89,
  originPrice: 129
}

const skuGoods = {
  title: goods.title,
  picture: goods.thumb,
  price: goods.price,
  originPrice: goods.originPrice
}

const skuTree: SeeSkuTreeItem[] = [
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

const skuList: SeeSkuListItem[] = [
  { id: 1, price: 89, stock: 12, specs: { color: 'c1', size: 's1' } },
  { id: 2, price: 89, stock: 0, specs: { color: 'c1', size: 's2' } },
  { id: 3, price: 99, stock: 5, specs: { color: 'c1', size: 's3' }, originPrice: 129 },
  { id: 4, price: 89, stock: 8, specs: { color: 'c2', size: 's1' } },
  { id: 5, price: 95, stock: 3, specs: { color: 'c2', size: 's2' } },
  { id: 6, price: 109, stock: 1, specs: { color: 'c2', size: 's3' }, originPrice: 149 }
]

const displayPrice = computed(() => activeSku.value?.price ?? goods.price)
const displayOrigin = computed(() => activeSku.value?.originPrice ?? goods.originPrice)
const displayThumb = computed(() => {
  if (activeSku.value?.picture) return activeSku.value.picture
  const colorId = selected.value[0]
  const color = skuTree[0]?.values.find((v) => v.id === colorId)
  return (color && color.imgUrl) || goods.thumb
})
const skuDesc = computed(() => {
  if (!activeSku.value) return t('productCard.demo.pickSku')
  const names = selected.value.map((id, idx) => skuTree[idx]?.values.find((v) => v.id === id)?.name).filter(Boolean)
  return names.join(' / ')
})

const openSku = () => {
  showSku.value = true
}

const onPlainClick = () => {
  toast.show({ message: t('productCard.demo.clicked') })
}

const summarize = (detail: SeeSkuSelectedDetail) => {
  const sku = detail.sku
  return (sku ? 'sku#' + sku.id + ' x' + detail.num : 'incomplete') + ' @' + (sku?.price ?? '-')
}

const onSelect = (detail: SeeSkuSelectedDetail) => {
  activeSku.value = detail.sku
  lastAction.value = 'select ' + summarize(detail)
}

const onAddCart = (detail: SeeSkuSelectedDetail) => {
  activeSku.value = detail.sku
  lastAction.value = 'cart ' + summarize(detail)
  showSku.value = false
  toast.success(t('productCard.demo.toastCart'))
}

const onBuy = (detail: SeeSkuSelectedDetail) => {
  activeSku.value = detail.sku
  lastAction.value = 'buy ' + summarize(detail)
  showSku.value = false
  toast.success(t('productCard.demo.toastBuy'))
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
  overflow: hidden;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
}
.footer {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  color: var(--see-tips-color);
}
.hint {
  display: block;
  padding: 0 24rpx 24rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
