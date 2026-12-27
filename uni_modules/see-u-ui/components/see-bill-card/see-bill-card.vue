<template>
  <view
    class="see-bill-card"
    :class="['see-bill-card--' + resolvedStatus, { 'see-bill-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-bill-card__header">
      <text class="see-bill-card__title">{{ title }}</text>
      <text class="see-bill-card__status">{{ statusText }}</text>
    </view>
    <view v-if="billNo" class="see-bill-card__no-row">
      <text class="see-bill-card__no">{{ t('billCard.billNo') }} {{ billNo }}</text>
      <view v-if="canCopy" class="see-bill-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-bill-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view class="see-bill-card__amount-row">
      <text class="see-bill-card__amount-label">{{ t('billCard.amount') }}</text>
      <view class="see-bill-card__amount">
        <text v-if="currency" class="see-bill-card__currency">{{ currency }}</text>
        <text class="see-bill-card__amount-text">{{ amountText }}</text>
      </view>
    </view>
    <view v-if="period || dueDate || showOverdue" class="see-bill-card__meta">
      <view v-if="period" class="see-bill-card__meta-row">
        <text class="see-bill-card__label">{{ t('billCard.period') }}</text>
        <text class="see-bill-card__meta-text">{{ period }}</text>
      </view>
      <view v-if="dueDate" class="see-bill-card__meta-row">
        <text class="see-bill-card__label">{{ t('billCard.dueDate') }}</text>
        <text class="see-bill-card__meta-text">{{ dueDate }}</text>
      </view>
      <view v-if="showOverdue" class="see-bill-card__meta-row">
        <text class="see-bill-card__overdue">{{ overdueText }}</text>
      </view>
    </view>
    <view v-if="isShowButton" class="see-bill-card__footer">
      <view
        class="see-bill-card__button"
        :class="{ 'see-bill-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedButton"
        @tap.stop="handleAction"
      >
        <text class="see-bill-card__button-text">{{ resolvedButton }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeBillCard 账单卡片
 * @description 账单卡片：展示账单标题、账单号（可复制）、账期、应缴金额、缴费截止日期与逾期天数，支持待缴费/已缴费/已逾期/已退款状态与操作按钮。
 * @tutorial https://www.seeuui.cn/components/bill-card/
 */
import { computed } from 'vue'
import { useSingleActionCard, useCardCopy } from '../../utils/shared/record-card'
import { cardDecimals, toAmount, toCount } from '../../utils/shared/card-values'
import type { SeeBillCardEmits, SeeBillCardExpose, SeeBillCardProps } from './type'

defineOptions({ name: 'SeeBillCard' })

const props = withDefaults(defineProps<SeeBillCardProps>(), {
  title: '',
  billNo: '',
  period: '',
  amount: 0,
  decimals: 2,
  currency: '¥',
  dueDate: '',
  overdueDays: 0,
  status: 'unpaid',
  buttonText: '',
  copyText: '',
  isCopyable: true,
  isShowButton: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeBillCardEmits>()
const { t, resolvedStatus, statusText, handleClick, resolvedButton, handleAction } = useSingleActionCard(props, emit, 'billCard', 'unpaid', {
  unpaid: 'pay',
  paid: 'detail',
  overdue: 'payNow',
  refunded: 'refund'
})
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'billNo', () => t('billCard.copy'))

const amountValue = computed(() => toAmount(props.amount))

const amountText = computed(() => amountValue.value.toFixed(cardDecimals(props.decimals)))

const overdueValue = computed(() => toCount(props.overdueDays))

const showOverdue = computed(() => resolvedStatus.value === 'overdue' && overdueValue.value > 0)

const overdueText = computed(() => t('billCard.overdue').replace('{count}', String(overdueValue.value)))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('billCard.title'), props.title, props.billNo, statusText.value].filter(Boolean).join(' ')
})

defineExpose<SeeBillCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get amount() {
    return amountValue.value
  },
  get amountText() {
    return amountText.value
  },
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-bill-card', $themed: false, $title: title);

@include see-card-statuses(
  '.see-bill-card',
  warning,
  (
    paid: success,
    overdue: danger,
    refunded: muted
  ),
  $themed: false
);

@include see-card-number('.see-bill-card', $themed: false);

.see-bill-card__amount-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-top: 20rpx;
}

.see-bill-card__amount-label {
  font-size: 24rpx;
  color: #86909c;
}

.see-bill-card__amount {
  display: flex;
  align-items: baseline;
  color: #1d2129;
}

.see-bill-card__currency {
  margin-right: 4rpx;
  font-size: 28rpx;
  font-weight: 600;
}

.see-bill-card__amount-text {
  font-size: 48rpx;
  font-weight: 700;
}

.see-bill-card--overdue .see-bill-card__amount {
  color: #f53f3f;
}

@include see-card-meta-panel('.see-bill-card');

.see-bill-card__overdue {
  font-size: 24rpx;
  color: #f53f3f;
}

.see-bill-card__footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}

@include see-card-buttons('.see-bill-card', $themed: false, $filled: true);

.see-bill-card--overdue .see-bill-card__button {
  border-color: #f53f3f;
  background: #f53f3f;
}

.see-bill-card--paid .see-bill-card__button,
.see-bill-card--refunded .see-bill-card__button {
  background: #fff;
}

.see-bill-card--paid .see-bill-card__button-text,
.see-bill-card--refunded .see-bill-card__button-text {
  color: #165dff;
}

@include see-card-disabled('.see-bill-card', $themed: false);
</style>
