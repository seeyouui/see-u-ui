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
import { useSingleActionCard } from '../../utils/shared/record-card'
import { cardDecimals, toAmount } from '../../utils/shared/card-values'
import type { ReceiptCardItem, SeeReceiptCardEmits, SeeReceiptCardExpose, SeeReceiptCardProps } from './type'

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
const { t, resolvedStatus, statusText, handleClick, resolvedButton, handleAction, canAct } = useSingleActionCard(
  props,
  emit,
  'receiptCard',
  'issued',
  {
    pending: 'pending',
    issued: 'issued',
    void: 'void'
  },
  ['void']
)

const toText = (value: unknown) => (value === null || value === undefined ? '' : String(value))

const validItems = computed<ReceiptCardItem[]>(() => {
  if (!Array.isArray(props.items)) return []
  return props.items
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({ label: toText(item.label), value: toText(item.value) }))
    .filter((item) => item.label !== '' || item.value !== '')
})

const amountText = computed(() => toAmount(props.amount).toFixed(cardDecimals(props.decimals)))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('receiptCard.title'), props.merchant, props.receiptNo, statusText.value].filter(Boolean).join(' ')
})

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
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-receipt-card', $themed: false, $header: false);

.see-receipt-card__header {
  @include see-card-row;
  padding-bottom: 16rpx;
  border-bottom: 1rpx dashed #e5e6eb;
}

.see-receipt-card__merchant {
  @include see-card-title($themed: false);
}

@include see-card-statuses(
  '.see-receipt-card',
  success,
  (
    pending: warning,
    void: muted
  ),
  $themed: false
);

.see-receipt-card__row {
  @include see-card-row;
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

@include see-card-single-action('.see-receipt-card', pending, $border: #165dff);
</style>
