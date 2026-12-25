<template>
  <view class="see-installment" :class="{ 'see-installment--disabled': isDisabled }" role="region" :aria-label="resolvedAria">
    <view class="see-installment__header">
      <text class="see-installment__title">{{ resolvedTitle }}</text>
      <view class="see-installment__amount">
        <text class="see-installment__amount-label">{{ t('installment.amount') }}</text>
        <text class="see-installment__amount-value">{{ currency }}{{ formatMoney(amountValue) }}</text>
      </view>
    </view>

    <view v-if="options.length" class="see-installment__plans" role="radiogroup">
      <view
        v-for="option in options"
        :key="option.periods"
        class="see-installment__plan"
        :class="{ 'see-installment__plan--active': option.periods === selectedPeriods }"
        role="radio"
        :aria-checked="option.periods === selectedPeriods"
        :aria-disabled="isDisabled"
        :aria-label="planAria(option)"
        @tap="handleSelect(option)"
      >
        <text v-if="option.free" class="see-installment__badge">{{ t('installment.free') }}</text>
        <text class="see-installment__periods">{{ periodsText(option.periods) }}</text>
        <text class="see-installment__monthly">{{ monthlyText(option) }}</text>
        <text class="see-installment__fee">{{ feeText(option) }}</text>
        <text v-if="option.label" class="see-installment__label">{{ option.label }}</text>
      </view>
    </view>
    <text v-else class="see-installment__empty">{{ t('installment.empty') }}</text>

    <view v-if="isShowConfirm && options.length" class="see-installment__footer">
      <view
        class="see-installment__confirm"
        :class="{ 'see-installment__confirm--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedConfirm"
        @tap="handleConfirm"
      >
        <text class="see-installment__confirm-text">{{ resolvedConfirm }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeInstallment 分期付款
 * @description 分期付款选择：展示分期金额与多个分期方案，自动计算每期应还金额与手续费，支持免息标记、选中状态（v-model）与确认按钮。
 * @tutorial https://www.seeuui.cn/components/installment/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { InstallmentOption, InstallmentPlan, SeeInstallmentEmits, SeeInstallmentExpose, SeeInstallmentProps } from './type'

defineOptions({ name: 'SeeInstallment' })

const props = withDefaults(defineProps<SeeInstallmentProps>(), {
  amount: 0,
  plans: () => [{ periods: 3 }, { periods: 6 }, { periods: 12 }],
  feeRate: 0,
  modelValue: 0,
  currency: '¥',
  decimals: 2,
  title: '',
  confirmText: '',
  isShowConfirm: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeInstallmentEmits>()
const { t } = useI18n()

const toAmount = (value: unknown) => {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, n)
}

const toRate = (value: unknown) => {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, n)
}

const amountValue = computed(() => toAmount(props.amount))

const decimalsValue = computed(() => {
  const n = Number(props.decimals)
  if (!Number.isFinite(n)) return 2
  return Math.min(4, Math.max(0, Math.floor(n)))
})

const round = (value: number) => {
  const factor = Math.pow(10, decimalsValue.value)
  return Math.round((value + Number.EPSILON) * factor) / factor
}

const formatMoney = (value: number) => value.toFixed(decimalsValue.value)

const options = computed<InstallmentOption[]>(() => {
  const list = Array.isArray(props.plans) ? props.plans : []
  const seen = new Set<number>()
  const result: InstallmentOption[] = []
  for (const plan of list as InstallmentPlan[]) {
    if (!plan || typeof plan !== 'object') continue
    const periods = Number(plan.periods)
    if (!Number.isFinite(periods)) continue
    const p = Math.floor(periods)
    if (p < 1 || seen.has(p)) continue
    seen.add(p)
    const rate = plan.feeRate === undefined || plan.feeRate === null ? toRate(props.feeRate) : toRate(plan.feeRate)
    const fee = round(amountValue.value * rate)
    const monthly = round((amountValue.value + fee) / p)
    result.push({ periods: p, monthly, fee, feeRate: rate, free: fee <= 0, label: plan.label ? String(plan.label) : '' })
  }
  return result
})

const selectedPeriods = computed(() => {
  const list = options.value
  if (!list.length) return 0
  const value = Math.floor(Number(props.modelValue))
  return list.some((o) => o.periods === value) ? value : list[0].periods
})

const selectedOption = computed(() => options.value.find((o) => o.periods === selectedPeriods.value))

const resolvedTitle = computed(() => props.title || t('installment.title'))
const resolvedConfirm = computed(() => props.confirmText || t('installment.confirm'))

const periodsText = (periods: number) => t('installment.periods').replace('{n}', String(periods))
const monthlyText = (option: InstallmentOption) => t('installment.monthly').replace('{amount}', props.currency + formatMoney(option.monthly))
const feeText = (option: InstallmentOption) =>
  option.free ? t('installment.noFee') : t('installment.fee').replace('{amount}', props.currency + formatMoney(option.fee))

const planAria = (option: InstallmentOption) =>
  [periodsText(option.periods), monthlyText(option), feeText(option), option.label].filter(Boolean).join(' ')

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [resolvedTitle.value, props.currency + formatMoney(amountValue.value)].join(' ')
})

const handleSelect = (option: InstallmentOption) => {
  if (props.isDisabled) return
  if (option.periods === selectedPeriods.value && Math.floor(Number(props.modelValue)) === option.periods) return
  emit('update:modelValue', option.periods)
  emit('onChange', option.periods, { ...option })
}

const handleConfirm = () => {
  if (props.isDisabled || !selectedOption.value) return
  emit('onConfirm', selectedPeriods.value, { ...selectedOption.value })
}

defineExpose<SeeInstallmentExpose>({
  get selected() {
    return selectedPeriods.value
  },
  get options() {
    return options.value.map((o) => ({ ...o }))
  }
})
</script>

<style lang="scss" scoped>
.see-installment {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-installment--disabled {
  opacity: 0.55;
}

.see-installment__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-installment__title {
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
}

.see-installment__amount {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
}

.see-installment__amount-label {
  font-size: 22rpx;
  color: #909399;
}

.see-installment__amount-value {
  font-size: 32rpx;
  font-weight: 600;
  color: #f53f3f;
}

.see-installment__plans {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-installment__plan {
  position: relative;
  display: flex;
  flex-direction: column;
  width: calc((100% - 16rpx) / 2);
  padding: 20rpx;
  border: 2rpx solid #e5e6eb;
  border-radius: 16rpx;
  background: #f7f8fa;
  box-sizing: border-box;
}

.see-installment__plan--active {
  border-color: #165dff;
  background: #e8f3ff;
}

.see-installment__badge {
  position: absolute;
  top: 0;
  right: 0;
  padding: 2rpx 12rpx;
  border-radius: 0 14rpx 0 12rpx;
  font-size: 20rpx;
  color: #fff;
  background: #ff7d00;
}

.see-installment__periods {
  font-size: 28rpx;
  font-weight: 600;
  color: #303133;
}

.see-installment__plan--active .see-installment__periods {
  color: #165dff;
}

.see-installment__monthly {
  margin-top: 6rpx;
  font-size: 24rpx;
  color: #4e5969;
}

.see-installment__fee {
  margin-top: 4rpx;
  font-size: 22rpx;
  color: #909399;
}

.see-installment__label {
  margin-top: 4rpx;
  font-size: 22rpx;
  color: #ff7d00;
}

.see-installment__empty {
  display: block;
  margin-top: 20rpx;
  padding: 32rpx 0;
  font-size: 26rpx;
  color: #909399;
  text-align: center;
}

.see-installment__footer {
  margin-top: 24rpx;
}

.see-installment__confirm {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18rpx 0;
  border-radius: 999rpx;
  background: #165dff;
}

.see-installment__confirm--disabled {
  background: #94bfff;
}

.see-installment__confirm-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #fff;
}
</style>
