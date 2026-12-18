<template>
  <view class="see-refund" role="group" :aria-label="resolvedAria" @tap="handleClick">
    <view class="see-refund__header">
      <view class="see-refund__icon" :class="'see-refund__icon--' + status" aria-hidden="true">
        <text class="see-refund__icon-text">{{ statusIcon }}</text>
      </view>
      <view class="see-refund__heading">
        <text class="see-refund__status" :class="'see-refund__status--' + status">{{ statusLabel }}</text>
        <text v-if="description" class="see-refund__desc">{{ description }}</text>
      </view>
      <view v-if="amount !== ''" class="see-refund__amount-col">
        <text class="see-refund__amount-label">{{ t('refund.amount') }}</text>
        <text class="see-refund__amount">{{ currency }}{{ amountText }}</text>
      </view>
    </view>

    <view v-if="steps.length" class="see-refund__steps">
      <view
        v-for="(step, i) in steps"
        :key="i"
        class="see-refund__step"
        :class="{ 'see-refund__step--done': i <= currentIndex, 'see-refund__step--current': i === currentIndex }"
      >
        <view class="see-refund__dot" aria-hidden="true" />
        <view v-if="i < steps.length - 1" class="see-refund__line" aria-hidden="true" />
        <text class="see-refund__step-title">{{ step.title }}</text>
        <text v-if="step.time" class="see-refund__step-time">{{ step.time }}</text>
      </view>
    </view>

    <view v-if="reason || refundNo" class="see-refund__meta">
      <view v-if="reason" class="see-refund__row">
        <text class="see-refund__label">{{ t('refund.reason') }}</text>
        <text class="see-refund__value">{{ reason }}</text>
      </view>
      <view v-if="refundNo" class="see-refund__row">
        <text class="see-refund__label">{{ t('refund.refundNo') }}</text>
        <text class="see-refund__value">{{ refundNo }}</text>
        <text v-if="isCopyable" class="see-refund__copy" role="button" :aria-label="t('refund.copyAria')" @tap.stop="handleCopy">
          {{ t('refund.copy') }}
        </text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeRefund 退款进度
 * @description 退款/售后进度卡片：退款状态与说明、退款金额、退款原因、退款单号（可复制）以及退款进度节点。
 * @tutorial https://www.seeuui.cn/components/refund/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { RefundStatus, SeeRefundEmits, SeeRefundExpose, SeeRefundProps } from './type'

defineOptions({ name: 'SeeRefund' })

const props = withDefaults(defineProps<SeeRefundProps>(), {
  status: 'applied',
  statusText: '',
  description: '',
  amount: '',
  currency: '¥',
  reason: '',
  refundNo: '',
  isCopyable: true,
  steps: () => [],
  current: -1,
  ariaLabel: ''
})

const emit = defineEmits<SeeRefundEmits>()
const { t } = useI18n()

const STATUS_KEYS: Record<RefundStatus, string> = {
  applied: 'refund.status.applied',
  processing: 'refund.status.processing',
  returning: 'refund.status.returning',
  refunded: 'refund.status.refunded',
  rejected: 'refund.status.rejected'
}

const STATUS_ICONS: Record<RefundStatus, string> = {
  applied: '\u23f3',
  processing: '\u23f3',
  returning: '\u21a9',
  refunded: '\u2713',
  rejected: '\u2715'
}

const statusLabel = computed(() => props.statusText || t(STATUS_KEYS[props.status] || STATUS_KEYS.applied))

const statusIcon = computed(() => STATUS_ICONS[props.status] || STATUS_ICONS.applied)

const amountText = computed(() => {
  const n = typeof props.amount === 'number' ? props.amount : parseFloat(props.amount || '0')
  return (Number.isFinite(n) ? n : 0).toFixed(2)
})

const currentIndex = computed(() => (props.current < 0 ? props.steps.length - 1 : Math.min(props.current, props.steps.length - 1)))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [statusLabel.value, props.description, props.refundNo].filter(Boolean).join(' ')
})

const handleClick = () => emit('onClick')

const handleCopy = () => {
  if (!props.refundNo) return
  uni.setClipboardData({
    data: props.refundNo,
    success: () => emit('onCopy', props.refundNo)
  })
}

defineExpose<SeeRefundExpose>({
  get statusLabel() {
    return statusLabel.value
  },
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-refund {
  padding: 28rpx 24rpx;
  border-radius: 16rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-refund__header {
  display: flex;
  align-items: center;
}

.see-refund__icon {
  flex-shrink: 0;
  width: 64rpx;
  height: 64rpx;
  margin-right: 20rpx;
  border-radius: 50%;
  background: var(--see-warning, #ff9900);
  display: flex;
  align-items: center;
  justify-content: center;
}

.see-refund__icon--refunded {
  background: var(--see-success, #19be6b);
}

.see-refund__icon--rejected {
  background: var(--see-error, #ee0a24);
}

.see-refund__icon-text {
  font-size: 32rpx;
  line-height: 1;
  color: #fff;
}

.see-refund__heading {
  flex: 1;
  min-width: 0;
}

.see-refund__status {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-text-color, #323233);
}

.see-refund__desc {
  display: block;
  margin-top: 6rpx;
  font-size: 24rpx;
  line-height: 1.5;
  color: var(--see-tips-color, #969799);
}

.see-refund__amount-col {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  margin-left: 16rpx;
}

.see-refund__amount-label {
  font-size: 22rpx;
  color: var(--see-tips-color, #969799);
}

.see-refund__amount {
  margin-top: 4rpx;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-error, #ee0a24);
}

.see-refund__steps {
  display: flex;
  margin-top: 28rpx;
}

.see-refund__step {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
}

.see-refund__dot {
  width: 18rpx;
  height: 18rpx;
  border-radius: 50%;
  background: var(--see-border-color, #dcdee0);
  z-index: 1;
}

.see-refund__step--done .see-refund__dot {
  background: var(--see-primary, #3c9cff);
}

.see-refund__line {
  position: absolute;
  top: 8rpx;
  left: 50%;
  width: 100%;
  height: 2rpx;
  background: var(--see-border-color, #dcdee0);
}

.see-refund__step--done .see-refund__line {
  background: var(--see-primary, #3c9cff);
}

.see-refund__step-title {
  margin-top: 10rpx;
  font-size: 22rpx;
  text-align: center;
  color: var(--see-tips-color, #969799);
}

.see-refund__step--done .see-refund__step-title {
  color: var(--see-text-color, #323233);
}

.see-refund__step--current .see-refund__step-title {
  font-weight: 600;
  color: var(--see-primary, #3c9cff);
}

.see-refund__step-time {
  margin-top: 4rpx;
  font-size: 20rpx;
  color: var(--see-tips-color, #969799);
}

.see-refund__meta {
  margin-top: 24rpx;
  padding-top: 20rpx;
  border-top: 1px solid var(--see-border-color, #ebedf0);
}

.see-refund__row {
  display: flex;
  align-items: center;
  margin-top: 8rpx;
}

.see-refund__label {
  flex-shrink: 0;
  width: 150rpx;
  font-size: 24rpx;
  color: var(--see-tips-color, #969799);
}

.see-refund__value {
  flex: 1;
  min-width: 0;
  font-size: 24rpx;
  color: var(--see-text-color, #323233);
}

.see-refund__copy {
  flex-shrink: 0;
  margin-left: 12rpx;
  padding: 2rpx 12rpx;
  border: 1px solid var(--see-border-color, #dcdee0);
  border-radius: 999rpx;
  font-size: 22rpx;
  color: var(--see-text-color, #323233);
}
</style>
