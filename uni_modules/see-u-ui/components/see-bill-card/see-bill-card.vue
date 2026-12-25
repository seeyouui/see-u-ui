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
import { useI18n } from '../../locale'
import type { BillCardStatus, SeeBillCardEmits, SeeBillCardExpose, SeeBillCardProps } from './type'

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
const { t } = useI18n()

const STATUSES: BillCardStatus[] = ['unpaid', 'paid', 'overdue', 'refunded']

const resolvedStatus = computed<BillCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'unpaid'))

const toCount = (value: unknown) => {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.floor(n))
}

const amountValue = computed(() => {
  const n = Number(props.amount)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, n)
})

const decimalsValue = computed(() => {
  const n = Number(props.decimals)
  if (!Number.isFinite(n)) return 2
  return Math.min(4, Math.max(0, Math.floor(n)))
})

const amountText = computed(() => amountValue.value.toFixed(decimalsValue.value))

const overdueValue = computed(() => toCount(props.overdueDays))

const showOverdue = computed(() => resolvedStatus.value === 'overdue' && overdueValue.value > 0)

const overdueText = computed(() => t('billCard.overdue').replace('{count}', String(overdueValue.value)))

const statusText = computed(() => {
  const map: Record<BillCardStatus, string> = {
    unpaid: 'billCard.statusUnpaid',
    paid: 'billCard.statusPaid',
    overdue: 'billCard.statusOverdue',
    refunded: 'billCard.statusRefunded'
  }
  return t(map[resolvedStatus.value])
})

const resolvedButton = computed(() => {
  if (props.buttonText) return props.buttonText
  const map: Record<BillCardStatus, string> = {
    unpaid: 'billCard.pay',
    paid: 'billCard.detail',
    overdue: 'billCard.payNow',
    refunded: 'billCard.refund'
  }
  return t(map[resolvedStatus.value])
})

const resolvedCopy = computed(() => props.copyText || t('billCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.billNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('billCard.title'), props.title, props.billNo, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleAction = () => {
  if (props.isDisabled) return
  emit('onAction', resolvedStatus.value)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const no = String(props.billNo)
  uni.setClipboardData({
    data: no,
    success: () => emit('onCopy', no)
  })
}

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
.see-bill-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-bill-card--disabled {
  opacity: 0.55;
}

.see-bill-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-bill-card__title {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: #1d2129;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-bill-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #ff7d00;
  background: #fff7e8;
}

.see-bill-card--paid .see-bill-card__status {
  color: #00b42a;
  background: #e8ffea;
}

.see-bill-card--overdue .see-bill-card__status {
  color: #f53f3f;
  background: #ffece8;
}

.see-bill-card--refunded .see-bill-card__status {
  color: #86909c;
  background: #f2f3f5;
}

.see-bill-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-bill-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: #4e5969;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-bill-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid #c9cdd4;
  border-radius: 6rpx;
}

.see-bill-card__copy-text {
  font-size: 20rpx;
  color: #4e5969;
}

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

.see-bill-card__meta {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-top: 20rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: #f7f8fa;
}

.see-bill-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-bill-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: #86909c;
}

.see-bill-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: #4e5969;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-bill-card__overdue {
  font-size: 24rpx;
  color: #f53f3f;
}

.see-bill-card__footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}

.see-bill-card__button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 140rpx;
  padding: 10rpx 28rpx;
  border: 1rpx solid #165dff;
  border-radius: 999rpx;
  background: #165dff;
  box-sizing: border-box;
}

.see-bill-card__button-text {
  font-size: 26rpx;
  color: #fff;
}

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

.see-bill-card__button--disabled {
  border-color: #e5e6eb;
  background: #f2f3f5;
}

.see-bill-card__button--disabled .see-bill-card__button-text {
  color: #c9cdd4;
}
</style>
