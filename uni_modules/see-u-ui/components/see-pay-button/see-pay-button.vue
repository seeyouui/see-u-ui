<template>
  <view
    class="see-pay-button"
    :class="{
      'see-pay-button--fixed': isFixed,
      'see-pay-button--disabled': isDisabled || isLoading,
      ['see-pay-button--' + size]: true
    }"
    role="region"
    :aria-label="resolvedAria"
  >
    <view class="see-pay-button__inner">
      <view class="see-pay-button__meta">
        <text v-if="tipText" class="see-pay-button__tip">{{ tipText }}</text>
        <view class="see-pay-button__amount-row">
          <text class="see-pay-button__label">{{ t('payButton.payable') }}</text>
          <text class="see-pay-button__amount">{{ displayAmount }}</text>
        </view>
      </view>
      <view
        class="see-pay-button__btn"
        role="button"
        :aria-disabled="isDisabled || isLoading ? 'true' : undefined"
        :aria-busy="isLoading ? 'true' : undefined"
        @tap="handleSubmit"
      >
        <text class="see-pay-button__btn-text">{{ resolvedButtonText }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeePayButton 支付栏
 * @description 底部支付栏：展示应付金额与支付按钮，支持加载/禁用与固定底栏。
 * @tutorial https://www.seeuui.cn/components/pay-button/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { SeePayButtonEmits, SeePayButtonExpose, SeePayButtonProps } from './type'

defineOptions({ name: 'SeePayButton' })

const props = withDefaults(defineProps<SeePayButtonProps>(), {
  amount: '',
  currency: '¥',
  decimals: 2,
  buttonText: '',
  tipText: '',
  isLoading: false,
  isDisabled: false,
  isFixed: true,
  size: 'default',
  ariaLabel: ''
})

const emit = defineEmits<SeePayButtonEmits>()
const { t } = useI18n()

const formatAmount = (value: string | number, decimals: number) => {
  const num = typeof value === 'number' ? value : Number(String(value).replace(/[^0-9.-]/g, ''))
  if (!Number.isFinite(num)) return (0).toFixed(Math.max(0, decimals))
  return num.toFixed(Math.max(0, decimals))
}

const amountValue = computed(() => formatAmount(props.amount, props.decimals))

const displayAmount = computed(() => props.currency + amountValue.value)

const resolvedButtonText = computed(() => {
  if (props.isLoading) return t('payButton.loading')
  if (props.buttonText) return props.buttonText
  return t('payButton.submit')
})

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('payButton.payable'), displayAmount.value, resolvedButtonText.value].join(' ')
})

const handleSubmit = () => {
  if (props.isDisabled || props.isLoading) return
  emit('onSubmit', amountValue.value)
}

defineExpose<SeePayButtonExpose>({
  get displayAmount() {
    return displayAmount.value
  }
})
</script>

<style lang="scss" scoped>
.see-pay-button {
  width: 100%;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
  border-top: 1px solid var(--see-border-four-color, #ebedf0);
}

.see-pay-button--fixed {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}

.see-pay-button__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  padding: 16rpx 24rpx;
}

.see-pay-button__meta {
  flex: 1;
  min-width: 0;
}

.see-pay-button__tip {
  display: block;
  margin-bottom: 4rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #969799);
}

.see-pay-button__amount-row {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8rpx;
}

.see-pay-button__label {
  font-size: 24rpx;
  color: var(--see-text-color, #323233);
}

.see-pay-button__amount {
  font-size: 36rpx;
  font-weight: 600;
  color: var(--see-error, #ee0a24);
  font-variant-numeric: tabular-nums;
}

.see-pay-button--small .see-pay-button__amount {
  font-size: 30rpx;
}

.see-pay-button--large .see-pay-button__amount {
  font-size: 40rpx;
}

.see-pay-button__btn {
  flex-shrink: 0;
  min-width: 220rpx;
  padding: 0 36rpx;
  height: 80rpx;
  border-radius: 999rpx;
  background: var(--see-primary, #3c9cff);
  display: flex;
  align-items: center;
  justify-content: center;
}

.see-pay-button--small .see-pay-button__btn {
  height: 64rpx;
  min-width: 180rpx;
}

.see-pay-button--large .see-pay-button__btn {
  height: 88rpx;
}

.see-pay-button__btn-text {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--see-dark-text, #fff);
}

.see-pay-button--disabled .see-pay-button__btn {
  opacity: 0.55;
}
</style>
