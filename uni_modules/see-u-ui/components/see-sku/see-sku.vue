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
        <view class="see-sku__close" role="button" aria-label="关闭" tabindex="0" @tap="close" @keydown="handleCloseKeydown">
          <text class="see-sku__close-icon">×</text>
        </view>
      </view>

      <scroll-view scroll-y class="see-sku__body" :show-scrollbar="false">
        <view v-for="(tree, treeIndex) in safeSkuTree" :key="treeKey(tree, treeIndex)" class="see-sku__row">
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
              :tabindex="isValueDisabled(treeIndex, value) ? -1 : 0"
              @tap="selectValue(treeIndex, value)"
              @keydown="handleValueKeydown($event, treeIndex, value)"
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
            :min="normalizedStartSaleNum"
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
          :tabindex="canSubmit ? 0 : -1"
          @tap="handleAddCart"
          @keydown="handleAddCartKeydown"
        >
          <text class="see-sku__action-text">{{ addCartText }}</text>
        </view>
        <view
          v-if="isShowBuy"
          class="see-sku__action see-sku__action--buy"
          :class="{ 'see-sku__action--disabled': !canSubmit }"
          role="button"
          :aria-disabled="!canSubmit ? 'true' : 'false'"
          :tabindex="canSubmit ? 0 : -1"
          @tap="handleBuy"
          @keydown="handleBuyKeydown"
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
import type { SeeSkuProps, SeeSkuEmits, SeeSkuListItem, SeeSkuTreeItem, SeeSkuTreeValue, SeeSkuSelectedDetail, SeeSkuGoods } from './type'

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

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object'

/** 安全的规格树：非数组视为空，忽略 null / 非对象的规格与规格值，values 非数组视为空 */
const safeSkuTree = computed<SeeSkuTreeItem[]>(() => {
  const tree = props.skuTree as unknown
  if (!Array.isArray(tree)) return []
  return tree
    .filter((item): item is SeeSkuTreeItem => isRecord(item))
    .map((item) => ({
      ...item,
      values: Array.isArray(item.values) ? item.values.filter((v) => isRecord(v)) : []
    }))
})

/** 安全的 SKU 列表：非数组视为空，忽略 null / 非对象项与 specs 为空的项 */
const safeSkuList = computed<SeeSkuListItem[]>(() => {
  const list = props.skuList as unknown
  if (!Array.isArray(list)) return []
  return list.filter((item): item is SeeSkuListItem => isRecord(item) && isRecord((item as unknown as SeeSkuListItem).specs))
})

/** 安全的商品信息 */
const safeGoods = computed<SeeSkuGoods>(() => (isRecord(props.goods) ? (props.goods as SeeSkuGoods) : {}))

/** 规范化后的起售数量：非有限数或小于 1 时回退为 1，小数向下取整 */
const normalizedStartSaleNum = computed(() => {
  const n = Number(props.startSaleNum)
  if (!Number.isFinite(n) || n < 1) return 1
  return Math.floor(n)
})

const selected = ref<Array<string | number | null>>([])
const innerNum = ref(1)
const numLabel = '购买数量'

const treeKey = (tree: SeeSkuTreeItem, index: number) => tree.key || tree.name || index

const normalizeSelected = (value?: Array<string | number | null>) => {
  const len = safeSkuTree.value.length
  const list = Array.isArray(value) ? value : []
  const next: Array<string | number | null> = []
  for (let i = 0; i < len; i++) {
    next[i] = list[i] !== undefined ? list[i] : null
  }
  return next
}

watch(
  () => [props.modelValue, safeSkuTree.value] as const,
  () => {
    selected.value = normalizeSelected(props.modelValue)
  },
  { immediate: true, deep: true }
)

const getSpecIds = ({ specs }: SeeSkuListItem): string[] => {
  if (Array.isArray(specs)) return specs.map(String)
  return safeSkuTree.value.map((tree, index) => {
    const key = tree.key || tree.name
    return String(specs[key] ?? specs['s' + (index + 1)])
  })
}

const isBlank = (id: string | number | null | undefined) => id === null || id === undefined || id === ''
const selectedIds = computed(() => selected.value.map((id) => (isBlank(id) ? null : String(id))))
const skuRows = computed(() => safeSkuList.value.map((item) => ({ item, ids: getSpecIds(item) })))
const stockedRows = computed(() => skuRows.value.filter(({ item }) => item.stock > 0))

const matchedSku = computed<SeeSkuListItem | null>(() => {
  const picked = selectedIds.value
  if (!picked.length || picked.includes(null)) return null
  // 完整匹配保留列表顺序，即使首个匹配项已售罄。
  return skuRows.value.find(({ ids }) => ids.every((id, index) => id === String(picked[index])))?.item ?? null
})

const isComplete = computed(() => !!matchedSku.value)

const stock = computed(() => matchedSku.value?.stock ?? 0)

const numMax = computed(() => {
  const stockMax = matchedSku.value ? matchedSku.value.stock : 0
  const quota = Number(props.quota)
  if (Number.isFinite(quota) && quota > 0) return Math.max(normalizedStartSaleNum.value, Math.min(stockMax, Math.floor(quota)))
  return Math.max(normalizedStartSaleNum.value, stockMax)
})

/** 规范化数量：非有限数或非正数回退为起售数量，小数向下取整，并限制在 [起售数量, 上限] */
const normalizeNum = (val: unknown) => {
  const n = Number(val)
  const start = normalizedStartSaleNum.value
  if (!Number.isFinite(n) || n <= 0) return start
  const floored = Math.max(start, Math.floor(n))
  return matchedSku.value ? Math.min(floored, numMax.value) : floored
}

watch(
  () => [props.num, normalizedStartSaleNum.value, matchedSku.value] as const,
  () => {
    innerNum.value = normalizeNum(props.num)
  },
  { immediate: true }
)

const canSubmit = computed(() => isComplete.value && stock.value > 0 && innerNum.value >= normalizedStartSaleNum.value)

const displayPicture = computed(() => {
  if (matchedSku.value?.picture) return matchedSku.value.picture
  for (let i = 0; i < selected.value.length; i++) {
    const id = selected.value[i]
    if (id === null || id === undefined) continue
    const value = safeSkuTree.value[i]?.values.find((v) => String(v.id) === String(id))
    if (value?.imgUrl) return value.imgUrl
  }
  return safeGoods.value.picture || ''
})

const displayPriceText = computed(() => {
  const price = matchedSku.value?.price ?? safeGoods.value.price
  if (price === undefined || price === null) return '--'
  return String(price)
})

const displayOriginText = computed(() => {
  const origin = matchedSku.value?.originPrice ?? safeGoods.value.originPrice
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
    const value = safeSkuTree.value[index]?.values.find((v) => String(v.id) === String(id))
    if (value) names.push(value.name)
  })
  if (!names.length) return safeGoods.value.title || '请选择规格'
  return '已选：' + names.join(' / ')
})

const isSelected = (treeIndex: number, id: string | number) => String(selected.value[treeIndex]) === String(id)

/** 某个选项可选，当且仅当有货的 SKU 满足其余维度的所有已选值。 */
const availableIds = computed(() => {
  const picked = selectedIds.value
  const choices = safeSkuTree.value.map(() => new Set<string>())
  stockedRows.value.forEach(({ ids }) => {
    let mismatch = -1
    for (let i = 0; i < picked.length; i++) {
      if (picked[i] === null || picked[i] === String(ids[i])) continue
      // 两处不匹配时，单独切换任一规格都无法命中此 SKU。
      if (mismatch !== -1) return
      mismatch = i
    }
    if (mismatch !== -1) {
      choices[mismatch].add(String(ids[mismatch]))
    } else {
      for (let i = 0; i < choices.length; i++) choices[i].add(String(ids[i]))
    }
  })
  return choices
})

const isValueDisabled = (treeIndex: number, value: SeeSkuTreeValue) => {
  if (value.isDisabled) return true
  const choices = availableIds.value[treeIndex]
  return isBlank(value.id) ? choices.size === 0 : !choices.has(String(value.id))
}

const buildDetail = (): SeeSkuSelectedDetail => ({
  selected: selected.value.slice(),
  sku: matchedSku.value,
  goods: safeGoods.value,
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
    const capped = Math.max(normalizedStartSaleNum.value, matchedSku.value.stock)
    innerNum.value = capped
    emit('update:num', capped)
  }
}

const onNumUpdate = (value: number) => {
  const next = normalizeNum(value)
  innerNum.value = next
  emit('update:num', next)
}

/** H5 下 Enter / Space 是否为激活键 */
const isActivationKey = (e: KeyboardEvent) => e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar'

const handleCloseKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (!isActivationKey(e)) return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  close()
  // #endif
}

const handleValueKeydown = (e: KeyboardEvent, treeIndex: number, value: SeeSkuTreeValue) => {
  // #ifdef H5
  if (!isActivationKey(e)) return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  selectValue(treeIndex, value)
  // #endif
}

const handleAddCartKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (!isActivationKey(e)) return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  handleAddCart()
  // #endif
}

const handleBuyKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (!isActivationKey(e)) return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  handleBuy()
  // #endif
}

const onNumOverlimit = () => {
  emit('onOverlimit', innerNum.value <= normalizedStartSaleNum.value ? 'min' : 'max')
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
