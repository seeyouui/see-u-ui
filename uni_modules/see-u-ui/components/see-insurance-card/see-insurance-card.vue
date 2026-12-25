<template>
  <view
    class="see-insurance-card"
    :class="['see-insurance-card--' + resolvedStatus, { 'see-insurance-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-insurance-card__header">
      <text class="see-insurance-card__name">{{ policyName }}</text>
      <text class="see-insurance-card__status">{{ statusText }}</text>
    </view>
    <view v-if="policyNo" class="see-insurance-card__no-row">
      <text class="see-insurance-card__no">{{ t('insuranceCard.policyNo') }} {{ policyNo }}</text>
      <view v-if="canCopy" class="see-insurance-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-insurance-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="insured || startDate || endDate" class="see-insurance-card__meta">
      <view v-if="insured" class="see-insurance-card__meta-row">
        <text class="see-insurance-card__label">{{ t('insuranceCard.insured') }}</text>
        <text class="see-insurance-card__meta-text">{{ insured }}</text>
      </view>
      <view v-if="startDate || endDate" class="see-insurance-card__meta-row">
        <text class="see-insurance-card__label">{{ t('insuranceCard.period') }}</text>
        <text class="see-insurance-card__meta-text">{{ startDate }} ~ {{ endDate }}</text>
      </view>
    </view>
    <view v-if="showCoverage || showPremium" class="see-insurance-card__amounts">
      <view v-if="showCoverage" class="see-insurance-card__amount-item">
        <text class="see-insurance-card__amount">{{ currency }}{{ coverageText }}</text>
        <text class="see-insurance-card__label">{{ t('insuranceCard.coverage') }}</text>
      </view>
      <view v-if="showPremium" class="see-insurance-card__amount-item">
        <text class="see-insurance-card__amount">{{ currency }}{{ premiumText }}</text>
        <text class="see-insurance-card__label">{{ t('insuranceCard.premium') }}</text>
      </view>
    </view>
    <view v-if="showDaysLeft || isShowButton" class="see-insurance-card__footer">
      <text v-if="showDaysLeft" class="see-insurance-card__days">{{ daysLeftText }}</text>
      <view v-else class="see-insurance-card__spacer" />
      <view
        v-if="isShowButton"
        class="see-insurance-card__button"
        :class="{ 'see-insurance-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedButton"
        @tap.stop="handleAction"
      >
        <text class="see-insurance-card__button-text">{{ resolvedButton }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeInsuranceCard 保单卡片
 * @description 保单卡片：展示保单名称、保单号（可复制）、被保险人、保障期限、保额、保费与剩余保障天数，支持待生效/保障中/已过期/已退保状态与操作按钮。
 * @tutorial https://www.seeuui.cn/components/insurance-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { InsuranceCardStatus, SeeInsuranceCardEmits, SeeInsuranceCardExpose, SeeInsuranceCardProps } from './type'

defineOptions({ name: 'SeeInsuranceCard' })

const props = withDefaults(defineProps<SeeInsuranceCardProps>(), {
  policyName: '',
  policyNo: '',
  insured: '',
  startDate: '',
  endDate: '',
  coverage: 0,
  premium: 0,
  decimals: 2,
  currency: '¥',
  daysLeft: -1,
  status: 'pending',
  buttonText: '',
  copyText: '',
  isCopyable: true,
  isShowButton: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeInsuranceCardEmits>()
const { t } = useI18n()

const STATUSES: InsuranceCardStatus[] = ['pending', 'active', 'expired', 'surrendered']

const resolvedStatus = computed<InsuranceCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'pending'))

const toAmount = (value: number | string) => {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, n)
}

const coverageValue = computed(() => toAmount(props.coverage))

const premiumValue = computed(() => toAmount(props.premium))

const decimalsValue = computed(() => {
  const n = Number(props.decimals)
  if (!Number.isFinite(n)) return 2
  return Math.min(4, Math.max(0, Math.floor(n)))
})

const coverageText = computed(() => coverageValue.value.toFixed(decimalsValue.value))

const premiumText = computed(() => premiumValue.value.toFixed(decimalsValue.value))

const showCoverage = computed(() => coverageValue.value > 0)

const showPremium = computed(() => premiumValue.value > 0)

const daysLeftValue = computed(() => {
  const n = Number(props.daysLeft)
  if (!Number.isFinite(n) || n < 0) return -1
  return Math.floor(n)
})

const showDaysLeft = computed(() => resolvedStatus.value === 'active' && daysLeftValue.value >= 0)

const daysLeftText = computed(() => t('insuranceCard.daysLeft').replace('{days}', String(daysLeftValue.value)))

const statusText = computed(() => {
  const map: Record<InsuranceCardStatus, string> = {
    pending: 'insuranceCard.statusPending',
    active: 'insuranceCard.statusActive',
    expired: 'insuranceCard.statusExpired',
    surrendered: 'insuranceCard.statusSurrendered'
  }
  return t(map[resolvedStatus.value])
})

const resolvedButton = computed(() => {
  if (props.buttonText) return props.buttonText
  const map: Record<InsuranceCardStatus, string> = {
    pending: 'insuranceCard.view',
    active: 'insuranceCard.claim',
    expired: 'insuranceCard.renew',
    surrendered: 'insuranceCard.detail'
  }
  return t(map[resolvedStatus.value])
})

const resolvedCopy = computed(() => props.copyText || t('insuranceCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.policyNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('insuranceCard.title'), props.policyName, props.policyNo, statusText.value].filter(Boolean).join(' ')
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
  const no = String(props.policyNo)
  uni.setClipboardData({
    data: no,
    success: () => emit('onCopy', no)
  })
}

defineExpose<SeeInsuranceCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get coverage() {
    return coverageValue.value
  },
  get premium() {
    return premiumValue.value
  },
  get daysLeft() {
    return daysLeftValue.value
  },
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-insurance-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-insurance-card--disabled {
  opacity: 0.55;
}

.see-insurance-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-insurance-card__name {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: #1d2129;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-insurance-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #86909c;
  background: #f2f3f5;
}

.see-insurance-card--pending .see-insurance-card__status {
  color: #ff7d00;
  background: #fff7e8;
}

.see-insurance-card--active .see-insurance-card__status {
  color: #00b42a;
  background: #e8ffea;
}

.see-insurance-card--surrendered .see-insurance-card__status {
  color: #f53f3f;
  background: #ffece8;
}

.see-insurance-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-insurance-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: #4e5969;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-insurance-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid #c9cdd4;
  border-radius: 6rpx;
}

.see-insurance-card__copy-text {
  font-size: 20rpx;
  color: #4e5969;
}

.see-insurance-card__meta {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-top: 20rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: #f7f8fa;
}

.see-insurance-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-insurance-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: #86909c;
}

.see-insurance-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: #4e5969;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-insurance-card__amounts {
  display: flex;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-insurance-card__amount-item {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4rpx;
}

.see-insurance-card__amount {
  font-size: 32rpx;
  font-weight: 600;
  color: #1d2129;
}

.see-insurance-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-insurance-card__spacer {
  flex: 1;
}

.see-insurance-card__days {
  flex: 1;
  font-size: 24rpx;
  color: #ff7d00;
}

.see-insurance-card__button {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  min-width: 140rpx;
  padding: 10rpx 28rpx;
  border: 1rpx solid #165dff;
  border-radius: 999rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-insurance-card__button-text {
  font-size: 26rpx;
  color: #165dff;
}

.see-insurance-card--active .see-insurance-card__button {
  background: #165dff;
}

.see-insurance-card--active .see-insurance-card__button-text {
  color: #fff;
}

.see-insurance-card__button--disabled {
  border-color: #e5e6eb;
  background: #f2f3f5;
}

.see-insurance-card__button--disabled .see-insurance-card__button-text {
  color: #c9cdd4;
}
</style>
