<template>
  <see-popup
    :show="show"
    position="bottom"
    :z-index="zIndex"
    :duration="duration"
    :is-round="isRound"
    :is-safe-area="isSafeArea"
    :is-overlay="true"
    :is-close-on-click-overlay="true"
    @on-open="emit('onOpen')"
    @on-close="handleClose"
    @update:show="(v: boolean) => emit('update:show', v)"
  >
    <view class="see-sku" role="dialog" :aria-label="ariaLabel">
      <view class="see-sku__header">
        <image class="see-sku__picture" :src="displayPicture" mode="aspectFill" />
        <view class="see-sku__header-info">
          <view class="see-sku__price-row">
            <text class="see-sku__currency">{{ currency }}</text>
            <text class="see-sku__price">{{ displayPriceText }}</text>
            <text v-if="displayOriginText" class="see-sku__origin">{{ currency }}{{ displayOriginText }}</text>
          </view>
          <text class="see-sku__stock">{{ stockText }}</text>
          <text class="see-sku__selected-tip">{{ selectedTip }}</text>
        </view>
        <view class="see-sku__close" role="button" aria-label="关闭" @tap="close">
          <text class="see-sku__close-icon">×</text>
        </view>
      </view>

      <scroll-view scroll-y class="see-sku__body" :show-scrollbar="false">
        <view v-for="(tree, treeIndex) in skuTree" :key="treeKey(tree, treeIndex)" class="see-sku__row">
          <text class="see-sku__row-title">{{ tree.name }}</text>
          <view class="see-sku__values">
            <view
              v-for="value in tree.values"
              :key="String(value.id)"
              class="see-sku__value"
              :class="{
                'see-sku__value--active': isSelected(treeIndex, value.id),
                'see-sku__value--disabled': isValueDisabled(treeIndex, value)
              }"
              role="button"
              :aria-pressed="isSelected(treeIndex, value.id) ? 'true' : 'false'"
              :aria-disabled="isValueDisabled(treeIndex, value) ? 'true' : 'false'"
              @tap="selectValue(treeIndex, value)"
            >
              <image v-if="value.imgUrl" class="see-sku__value-img" :src="value.imgUrl" mode="aspectFill" />
              <text class="see-sku__value-text">{{ value.name }}</text>
            </view>
          </view>
        </view>

        <view class="see-sku__num-row">
          <text class="see-sku__row-title">{{ numLabel }}</text>
          <see-number-box
            :model-value="innerNum"
            :min="startSaleNum"
            :max="numMax"
            :is-disabled="!matchedSku || matchedSku.stock <= 0"
            @update:model-value="onNumUpdate"
            @on-overlimit="onNumOverlimit"
          />
        </view>

        <slot :selected="selected" :sku="matchedSku" :num="innerNum" />
      </scroll-view>

      <view class="see-sku__actions">
        <view
          v-if="isShowAddCart"
          class="see-sku__action see-sku__action--cart"
          :class="{ 'see-sku__action--disabled': !canSubmit }"
          role="button"
          :aria-disabled="!canSubmit ? 'true' : 'false'"
          @tap="handleAddCart"
        >
          <text class="see-sku__action-text">{{ addCartText }}</text>
        </view>
        <view
          v-if="isShowBuy"
          class="see-sku__action see-sku__action--buy"
          :class="{ 'see-sku__action--disabled': !canSubmit }"
          role="button"
          :aria-disabled="!canSubmit ? 'true' : 'false'"
          @tap="handleBuy"
        >
          <text class="see-sku__action-text">{{ buyText }}</text>
        </view>
      </view>
    </view>
  </see-popup>
</template>

<script lang="ts" setup>
/**
 * SeeSku 商品规格
 * @description 商品 SKU 选择弹层：规格树、库存联动、数量步进、加入购物车/立即购买
 * @tutorial https://www.seeuui.cn/components/sku/
 * @property {Boolean} show 是否显示
 * @property {Object} goods 商品信息
 * @property {Array} skuTree 规格树
 * @property {Array} skuList SKU 列表
 * @property {Array} modelValue 已选规格值 id
 * @property {Number} num 购买数量
 * @event {Function} onSelect 规格变化
 * @event {Function} onAddCart 加入购物车
 * @event {Function} onBuy 立即购买
 */
import { computed, ref, watch } from 'vue'
import SeePopup from '../see-popup/see-popup.vue'
import SeeNumberBox from '../see-number-box/see-number-box.vue'
import type { SeeSkuProps, SeeSkuEmits, SeeSkuListItem, SeeSkuTreeItem, SeeSkuTreeValue, SeeSkuSelectedDetail } from './type'

defineOptions({ name: 'SeeSku' })

const props = withDefaults(defineProps<SeeSkuProps>(), {
  show: false,
  goods: () => ({}),
  skuTree: () => [],
  skuList: () => [],
  modelValue: () => [],
  num: 1,
  startSaleNum: 1,
  quota: 0,
  currency: '¥',
  addCartText: '加入购物车',
  buyText: '立即购买',
  isShowAddCart: true,
  isShowBuy: true,
  isHideSoldout: false,
  isRound: true,
  isSafeArea: true,
  zIndex: 1000,
  duration: 300,
  ariaLabel: '商品规格'
})

const emit = defineEmits<SeeSkuEmits>()

const selected = ref<Array<string | number | null>>([])
const innerNum = ref(1)
const numLabel = '购买数量'

const treeKey = (tree: SeeSkuTreeItem, index: number) => tree.key || tree.name || index

const normalizeSelected = (value?: Array<string | number | null>) => {
  const len = props.skuTree.length
  const next: Array<string | number | null> = []
  for (let i = 0; i < len; i++) {
    next[i] = value && value[i] !== undefined ? value[i] : null
  }
  return next
}

watch(
  () => [props.modelValue, props.skuTree] as const,
  () => {
    selected.value = normalizeSelected(props.modelValue)
  },
  { immediate: true, deep: true }
)

watch(
  () => props.num,
  (val) => {
    innerNum.value = typeof val === 'number' && val > 0 ? val : props.startSaleNum
  },
  { immediate: true }
)

const getSpecIds = (item: SeeSkuListItem): Array<string | number> => {
  if (Array.isArray(item.specs)) return item.specs
  return props.skuTree.map((tree, index) => {
    const key = tree.key || tree.name
    return item.specs[key] ?? item.specs['s' + (index + 1)]
  })
}

const matchesPartial = (item: SeeSkuListItem, draft: Array<string | number | null>) => {
  const ids = getSpecIds(item)
  for (let i = 0; i < draft.length; i++) {
    const picked = draft[i]
    if (picked === null || picked === undefined || picked === '') continue
    if (String(ids[i]) !== String(picked)) return false
  }
  return true
}

const matchedSku = computed<SeeSkuListItem | null>(() => {
  if (!props.skuTree.length) return null
  if (selected.value.some((v) => v === null || v === undefined || v === '')) return null
  return (
    props.skuList.find((item) => {
      const ids = getSpecIds(item)
      return ids.every((id, index) => String(id) === String(selected.value[index]))
    }) || null
  )
})

const isComplete = computed(() => !!matchedSku.value)

const stock = computed(() => matchedSku.value?.stock ?? 0)

const numMax = computed(() => {
  const stockMax = matchedSku.value ? matchedSku.value.stock : 0
  if (props.quota > 0) return Math.max(props.startSaleNum, Math.min(stockMax, props.quota))
  return Math.max(props.startSaleNum, stockMax)
})

const canSubmit = computed(() => isComplete.value && stock.value > 0 && innerNum.value >= props.startSaleNum)

const displayPicture = computed(() => {
  if (matchedSku.value?.picture) return matchedSku.value.picture
  for (let i = 0; i < selected.value.length; i++) {
    const id = selected.value[i]
    if (id === null || id === undefined) continue
    const value = props.skuTree[i]?.values.find((v) => String(v.id) === String(id))
    if (value?.imgUrl) return value.imgUrl
  }
  return props.goods.picture || ''
})

const displayPriceText = computed(() => {
  const price = matchedSku.value?.price ?? props.goods.price
  if (price === undefined || price === null) return '--'
  return String(price)
})

const displayOriginText = computed(() => {
  const origin = matchedSku.value?.originPrice ?? props.goods.originPrice
  if (origin === undefined || origin === null) return ''
  return String(origin)
})

const stockText = computed(() => {
  if (!isComplete.value) return '请选择完整规格'
  return '剩余 ' + stock.value + ' 件'
})

const selectedTip = computed(() => {
  const names: string[] = []
  selected.value.forEach((id, index) => {
    if (id === null || id === undefined) return
    const value = props.skuTree[index]?.values.find((v) => String(v.id) === String(id))
    if (value) names.push(value.name)
  })
  if (!names.length) return props.goods.title || '请选择规格'
  return '已选：' + names.join(' / ')
})

const isSelected = (treeIndex: number, id: string | number) => String(selected.value[treeIndex]) === String(id)

const isValueDisabled = (treeIndex: number, value: SeeSkuTreeValue) => {
  if (value.isDisabled) return true
  const draft = selected.value.slice()
  draft[treeIndex] = value.id
  const candidates = props.skuList.filter((item) => matchesPartial(item, draft))
  if (!candidates.length) return true
  const hasStock = candidates.some((item) => item.stock > 0)
  if (!hasStock && props.isHideSoldout) return true
  return !hasStock
}

const buildDetail = (): SeeSkuSelectedDetail => ({
  selected: selected.value.slice(),
  sku: matchedSku.value,
  goods: props.goods,
  num: innerNum.value,
  isComplete: isComplete.value
})

const selectValue = (treeIndex: number, value: SeeSkuTreeValue) => {
  if (isValueDisabled(treeIndex, value)) return
  const next = selected.value.slice()
  if (String(next[treeIndex]) === String(value.id)) next[treeIndex] = null
  else next[treeIndex] = value.id
  selected.value = next
  emit('update:modelValue', next.slice())
  emit('onSelect', buildDetail())
  if (matchedSku.value && innerNum.value > matchedSku.value.stock) {
    const capped = Math.max(props.startSaleNum, matchedSku.value.stock)
    innerNum.value = capped
    emit('update:num', capped)
  }
}

const onNumUpdate = (value: number) => {
  innerNum.value = value
  emit('update:num', value)
}

const onNumOverlimit = () => {
  emit('onOverlimit', innerNum.value <= props.startSaleNum ? 'min' : 'max')
}

const close = () => {
  emit('update:show', false)
}

const handleClose = () => {
  emit('onClose')
}

const handleAddCart = () => {
  if (!canSubmit.value) return
  emit('onAddCart', buildDetail())
}

const handleBuy = () => {
  if (!canSubmit.value) return
  emit('onBuy', buildDetail())
}
</script>

<style lang="scss" scoped>
.see-sku {
  display: flex;
  flex-direction: column;
  max-height: 80vh;
  background: var(--see-bg-color, #fff);
  border-radius: 24rpx 24rpx 0 0;
  overflow: hidden;
}

.see-sku__header {
  position: relative;
  display: flex;
  padding: 32rpx 32rpx 16rpx;
  gap: 24rpx;
}

.see-sku__picture {
  width: 180rpx;
  height: 180rpx;
  border-radius: 16rpx;
  background: var(--see-fill-color-light, #f2f3f5);
  flex-shrink: 0;
}

.see-sku__header-info {
  flex: 1;
  min-width: 0;
  padding-right: 48rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.see-sku__price-row {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8rpx;
}

.see-sku__currency,
.see-sku__price {
  color: var(--see-error, #f56c6c);
  font-weight: 600;
}

.see-sku__currency {
  font-size: 26rpx;
}

.see-sku__price {
  font-size: 40rpx;
  line-height: 1.2;
}

.see-sku__origin {
  margin-left: 8rpx;
  color: var(--see-tips-color, #909399);
  font-size: 24rpx;
  text-decoration: line-through;
}

.see-sku__stock,
.see-sku__selected-tip {
  color: var(--see-tips-color, #909399);
  font-size: 24rpx;
  line-height: 1.4;
}

.see-sku__selected-tip {
  color: var(--see-text-color, #303133);
}

.see-sku__close {
  position: absolute;
  top: 16rpx;
  right: 16rpx;
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.see-sku__close-icon {
  font-size: 40rpx;
  color: var(--see-tips-color, #909399);
  line-height: 1;
}

.see-sku__body {
  flex: 1;
  max-height: 52vh;
  padding: 8rpx 32rpx 24rpx;
  box-sizing: border-box;
}

.see-sku__row {
  margin-bottom: 28rpx;
}

.see-sku__row-title {
  display: block;
  margin-bottom: 16rpx;
  font-size: 28rpx;
  color: var(--see-text-color, #303133);
  font-weight: 500;
}

.see-sku__values {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.see-sku__value {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 12rpx 24rpx;
  border-radius: 999rpx;
  background: var(--see-fill-color-light, #f2f3f5);
  color: var(--see-text-color, #303133);
  font-size: 26rpx;
  line-height: 1.2;
  box-sizing: border-box;
}

.see-sku__value--active {
  background: var(--see-primary-light, #ecf5ff);
  color: var(--see-primary, #2979ff);
}

.see-sku__value--disabled {
  opacity: 0.4;
}

.see-sku__value-img {
  width: 36rpx;
  height: 36rpx;
  border-radius: 8rpx;
}

.see-sku__value-text {
  font-size: 26rpx;
}

.see-sku__num-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8rpx 0 24rpx;
}

.see-sku__actions {
  display: flex;
  gap: 16rpx;
  padding: 16rpx 24rpx calc(16rpx + env(safe-area-inset-bottom));
  border-top: 1px solid var(--see-border-color, #ebedf0);
}

.see-sku__action {
  flex: 1;
  height: 80rpx;
  border-radius: 999rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.see-sku__action--cart {
  background: var(--see-warning, #e6a23c);
}

.see-sku__action--buy {
  background: var(--see-error, #f56c6c);
}

.see-sku__action--disabled {
  opacity: 0.45;
}

.see-sku__action-text {
  color: var(--see-dark-text, #fff);
  font-size: 28rpx;
  font-weight: 500;
}
</style>
