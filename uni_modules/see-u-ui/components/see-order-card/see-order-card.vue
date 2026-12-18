<template>
  <view class="see-order-card" :class="{ 'see-order-card--disabled': isDisabled }" role="group" :aria-label="resolvedAria" @tap="handleClick">
    <view class="see-order-card__header">
      <text class="see-order-card__shop">{{ shopName }}</text>
      <text class="see-order-card__status" :class="'see-order-card__status--' + status">{{ statusLabel }}</text>
    </view>
    <text v-if="orderNo" class="see-order-card__no">{{ t('orderCard.orderNo') }}: {{ orderNo }}</text>

    <view v-for="(item, i) in items" :key="i" class="see-order-card__item" role="button" :aria-label="item.title" @tap.stop="handleItem(item, i)">
      <image v-if="item.thumb" class="see-order-card__thumb" :src="item.thumb" mode="aspectFill" />
      <view v-else class="see-order-card__thumb see-order-card__thumb--placeholder" aria-hidden="true" />
      <view class="see-order-card__info">
        <text class="see-order-card__title">{{ item.title }}</text>
        <text v-if="item.desc" class="see-order-card__desc">{{ item.desc }}</text>
      </view>
      <view class="see-order-card__price-col">
        <text v-if="item.price !== undefined && item.price !== ''" class="see-order-card__price">{{ currency }}{{ formatPrice(item.price) }}</text>
        <text class="see-order-card__num">x{{ item.num ?? 1 }}</text>
      </view>
    </view>

    <view class="see-order-card__summary">
      <text class="see-order-card__count">{{ t('orderCard.totalCount', { count: totalNum }) }}</text>
      <text class="see-order-card__total-label">{{ t('orderCard.total') }}</text>
      <text class="see-order-card__total">{{ currency }}{{ totalAmount }}</text>
    </view>

    <view v-if="isActions" class="see-order-card__actions" @tap.stop>
      <slot name="actions" :status="status">
        <view
          v-for="action in defaultActions"
          :key="action.key"
          class="see-order-card__action"
          :class="{ 'see-order-card__action--primary': action.primary }"
          role="button"
          :aria-label="action.label"
          @tap.stop="handleAction(action.key)"
        >
          <text class="see-order-card__action-text">{{ action.label }}</text>
        </view>
      </slot>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeOrderCard 订单卡片
 * @description 订单列表卡片：店铺名、订单状态、商品行、件数与合计金额，底部操作区支持插槽自定义。
 * @tutorial https://www.seeuui.cn/components/order-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { OrderCardItem, OrderCardStatus, SeeOrderCardEmits, SeeOrderCardExpose, SeeOrderCardProps } from './type'

defineOptions({ name: 'SeeOrderCard' })

const props = withDefaults(defineProps<SeeOrderCardProps>(), {
  shopName: '',
  status: 'pending',
  statusText: '',
  orderNo: '',
  items: () => [],
  totalPrice: '',
  currency: '¥',
  isActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeOrderCardEmits>()
const { t } = useI18n()

const STATUS_KEYS: Record<OrderCardStatus, string> = {
  pending: 'orderCard.status.pending',
  paid: 'orderCard.status.paid',
  shipped: 'orderCard.status.shipped',
  completed: 'orderCard.status.completed',
  cancelled: 'orderCard.status.cancelled'
}

const statusLabel = computed(() => props.statusText || t(STATUS_KEYS[props.status] || STATUS_KEYS.pending))

const toNumber = (v: number | string | undefined) => {
  const n = typeof v === 'number' ? v : parseFloat(v || '0')
  return Number.isFinite(n) ? n : 0
}

const formatPrice = (v: number | string | undefined) => toNumber(v).toFixed(2)

const totalNum = computed(() => props.items.reduce((sum, it) => sum + (it.num ?? 1), 0))

const totalAmount = computed(() => {
  if (props.totalPrice !== '' && props.totalPrice !== undefined) return formatPrice(props.totalPrice)
  return props.items.reduce((sum, it) => sum + toNumber(it.price) * (it.num ?? 1), 0).toFixed(2)
})

interface DefaultAction {
  key: string
  label: string
  primary?: boolean
}

const defaultActions = computed<DefaultAction[]>(() => {
  switch (props.status) {
    case 'pending':
      return [
        { key: 'cancel', label: t('orderCard.action.cancel') },
        { key: 'pay', label: t('orderCard.action.pay'), primary: true }
      ]
    case 'paid':
      return [{ key: 'remind', label: t('orderCard.action.remind') }]
    case 'shipped':
      return [
        { key: 'logistics', label: t('orderCard.action.logistics') },
        { key: 'confirm', label: t('orderCard.action.confirm'), primary: true }
      ]
    case 'completed':
      return [
        { key: 'delete', label: t('orderCard.action.delete') },
        { key: 'review', label: t('orderCard.action.review'), primary: true }
      ]
    default:
      return [
        { key: 'delete', label: t('orderCard.action.delete') },
        { key: 'rebuy', label: t('orderCard.action.rebuy') }
      ]
  }
})

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [props.shopName, statusLabel.value, props.orderNo].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleItem = (item: OrderCardItem, index: number) => {
  if (props.isDisabled) return
  emit('onItemClick', item, index)
}

const handleAction = (key: string) => {
  if (props.isDisabled) return
  emit('onAction', key)
}

defineExpose<SeeOrderCardExpose>({
  get statusLabel() {
    return statusLabel.value
  },
  get totalNum() {
    return totalNum.value
  },
  get totalAmount() {
    return totalAmount.value
  }
})
</script>

<style lang="scss" scoped>
.see-order-card {
  padding: 24rpx;
  border-radius: 16rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-order-card--disabled {
  opacity: 0.55;
}

.see-order-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-order-card__shop {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  font-weight: 600;
  color: var(--see-text-color, #323233);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.see-order-card__status {
  flex-shrink: 0;
  font-size: 26rpx;
  color: var(--see-primary, #3c9cff);
}

.see-order-card__status--pending {
  color: var(--see-warning, #ff9900);
}

.see-order-card__status--completed,
.see-order-card__status--cancelled {
  color: var(--see-tips-color, #969799);
}

.see-order-card__no {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #969799);
}

.see-order-card__item {
  display: flex;
  align-items: flex-start;
  margin-top: 20rpx;
}

.see-order-card__thumb {
  flex-shrink: 0;
  width: 140rpx;
  height: 140rpx;
  border-radius: 12rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}

.see-order-card__info {
  flex: 1;
  min-width: 0;
  margin: 0 16rpx;
}

.see-order-card__title {
  font-size: 28rpx;
  line-height: 1.4;
  color: var(--see-text-color, #323233);
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.see-order-card__desc {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: var(--see-tips-color, #969799);
}

.see-order-card__price-col {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.see-order-card__price {
  font-size: 28rpx;
  color: var(--see-text-color, #323233);
}

.see-order-card__num {
  margin-top: 6rpx;
  font-size: 24rpx;
  color: var(--see-tips-color, #969799);
}

.see-order-card__summary {
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  gap: 12rpx;
  margin-top: 20rpx;
}

.see-order-card__count,
.see-order-card__total-label {
  font-size: 24rpx;
  color: var(--see-tips-color, #969799);
}

.see-order-card__total {
  font-size: 30rpx;
  font-weight: 600;
  color: var(--see-text-color, #323233);
}

.see-order-card__actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-order-card__action {
  padding: 10rpx 28rpx;
  border: 1px solid var(--see-border-color, #dcdee0);
  border-radius: 999rpx;
}

.see-order-card__action--primary {
  border-color: var(--see-primary, #3c9cff);
}

.see-order-card__action-text {
  font-size: 24rpx;
  color: var(--see-text-color, #323233);
}

.see-order-card__action--primary .see-order-card__action-text {
  color: var(--see-primary, #3c9cff);
}
</style>
