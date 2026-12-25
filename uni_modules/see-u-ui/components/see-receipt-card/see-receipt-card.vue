<template>
  <view
    class="see-receipt-card"
    :class="['see-receipt-card--' + resolvedStatus, { 'see-receipt-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-receipt-card__header">
      <text class="see-receipt-card__merchant">{{ merchant }}</text>
      <text class="see-receipt-card__status">{{ statusText }}</text>
    </view>
    <view v-if="receiptNo" class="see-receipt-card__row">
      <text class="see-receipt-card__label">{{ t('receiptCard.receiptNo') }}</text>
      <text class="see-receipt-card__value">{{ receiptNo }}</text>
    </view>
    <view v-if="timeText" class="see-receipt-card__row">
      <text class="see-receipt-card__label">{{ t('receiptCard.time') }}</text>
      <text class="see-receipt-card__value">{{ timeText }}</text>
    </view>
    <view v-if="validItems.length" class="see-receipt-card__items">
      <view v-for="(item, index) in validItems" :key="index" class="see-receipt-card__row see-receipt-card__item">
        <text class="see-receipt-card__label">{{ item.label }}</text>
        <text class="see-receipt-card__value">{{ item.value }}</text>
      </view>
    </view>
    <view class="see-receipt-card__total">
      <text class="see-receipt-card__total-label">{{ t('receiptCard.total') }}</text>
      <text class="see-receipt-card__amount">{{ currency }}{{ amountText }}</text>
    </view>
    <view v-if="isShowButton" class="see-receipt-card__footer">
      <view
        class="see-receipt-card__button"
        :class="{ 'see-receipt-card__button--disabled': !canAct }"
        role="button"
        :aria-disabled="!canAct"
        :aria-label="resolvedButton"
        @tap.stop="handleAction"
      >
        <text class="see-receipt-card__button-text">{{ resolvedButton }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeReceiptCard 小票卡片
 * @description 小票卡片：展示商户名称、小票编号、交易时间、明细列表与合计金额，支持待开票/已开票/已作废状态与操作按钮。
 * @tutorial https://www.seeuui.cn/components/receipt-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { ReceiptCardItem, ReceiptCardStatus, SeeReceiptCardEmits, SeeReceiptCardExpose, SeeReceiptCardProps } from './type'

defineOptions({ name: 'SeeReceiptCard' })

const props = withDefaults(defineProps<SeeReceiptCardProps>(), {
  merchant: '',
  receiptNo: '',
  timeText: '',
  amount: 0,
  decimals: 2,
  currency: '¥',
  items: () => [],
  status: 'issued',
  buttonText: '',
  isShowButton: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeReceiptCardEmits>()
const { t } = useI18n()

const STATUSES: ReceiptCardStatus[] = ['pending', 'issued', 'void']

const resolvedStatus = computed<ReceiptCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'issued'))

const toText = (value: unknown) => (value === null || value === undefined ? '' : String(value))

const validItems = computed<ReceiptCardItem[]>(() => {
  if (!Array.isArray(props.items)) return []
  return props.items
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({ label: toText(item.label), value: toText(item.value) }))
    .filter((item) => item.label !== '' || item.value !== '')
})

const resolvedDecimals = computed(() => {
  const n = Number(props.decimals)
  if (!Number.isFinite(n)) return 2
  return Math.min(4, Math.max(0, Math.floor(n)))
})

const amountText = computed(() => {
  const n = Number(props.amount)
  const value = Number.isFinite(n) ? Math.max(0, n) : 0
  return value.toFixed(resolvedDecimals.value)
})

const statusText = computed(() => {
  const map: Record<ReceiptCardStatus, string> = {
    pending: 'receiptCard.statusPending',
    issued: 'receiptCard.statusIssued',
    void: 'receiptCard.statusVoid'
  }
  return t(map[resolvedStatus.value])
})

const resolvedButton = computed(() => {
  if (props.buttonText) return props.buttonText
  const map: Record<ReceiptCardStatus, string> = {
    pending: 'receiptCard.pending',
    issued: 'receiptCard.issued',
    void: 'receiptCard.void'
  }
  return t(map[resolvedStatus.value])
})

const canAct = computed(() => !props.isDisabled && resolvedStatus.value !== 'void')

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('receiptCard.title'), props.merchant, props.receiptNo, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleAction = () => {
  if (!canAct.value) return
  emit('onAction', resolvedStatus.value)
}

defineExpose<SeeReceiptCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get amount() {
    return amountText.value
  },
  get itemCount() {
    return validItems.value.length
  }
})
</script>

<style lang="scss" scoped>
.see-receipt-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-receipt-card--disabled {
  opacity: 0.55;
}

.see-receipt-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding-bottom: 16rpx;
  border-bottom: 1rpx dashed #e5e6eb;
}

.see-receipt-card__merchant {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: #1d2129;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-receipt-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #00b42a;
  background: #e8ffea;
}

.see-receipt-card--pending .see-receipt-card__status {
  color: #ff7d00;
  background: #fff7e8;
}

.see-receipt-card--void .see-receipt-card__status {
  color: #86909c;
  background: #f2f3f5;
}

.see-receipt-card__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 12rpx;
}

.see-receipt-card__label {
  flex-shrink: 0;
  font-size: 26rpx;
  color: #86909c;
}

.see-receipt-card__value {
  overflow: hidden;
  font-size: 26rpx;
  color: #4e5969;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-receipt-card__items {
  margin-top: 12rpx;
  padding-top: 4rpx;
  border-top: 1rpx dashed #e5e6eb;
}

.see-receipt-card__total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16rpx;
  padding-top: 16rpx;
  border-top: 1rpx dashed #e5e6eb;
}

.see-receipt-card__total-label {
  font-size: 28rpx;
  color: #1d2129;
}

.see-receipt-card__amount {
  font-size: 36rpx;
  font-weight: 600;
  color: #f53f3f;
}

.see-receipt-card--void .see-receipt-card__amount {
  color: #86909c;
  text-decoration: line-through;
}

.see-receipt-card__footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}

.see-receipt-card__button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 140rpx;
  padding: 10rpx 28rpx;
  border: 1rpx solid #165dff;
  border-radius: 999rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-receipt-card__button-text {
  font-size: 26rpx;
  color: #165dff;
}

.see-receipt-card--pending .see-receipt-card__button {
  border-color: #165dff;
  background: #165dff;
}

.see-receipt-card--pending .see-receipt-card__button-text {
  color: #fff;
}

.see-receipt-card__button--disabled {
  border-color: #e5e6eb;
  background: #f2f3f5;
}

.see-receipt-card__button--disabled .see-receipt-card__button-text {
  color: #c9cdd4;
}
</style>
