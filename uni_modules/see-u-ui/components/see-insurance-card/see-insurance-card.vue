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
import { useSingleActionCard, useCardCopy } from '../../utils/shared/record-card'
import { cardDecimals, toAmount } from '../../utils/shared/card-values'
import type { SeeInsuranceCardEmits, SeeInsuranceCardExpose, SeeInsuranceCardProps } from './type'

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
const { t, resolvedStatus, statusText, handleClick, resolvedButton, handleAction } = useSingleActionCard(props, emit, 'insuranceCard', 'pending', {
  pending: 'view',
  active: 'claim',
  expired: 'renew',
  surrendered: 'detail'
})
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'policyNo', () => t('insuranceCard.copy'))

const coverageValue = computed(() => toAmount(props.coverage))

const premiumValue = computed(() => toAmount(props.premium))

const coverageText = computed(() => coverageValue.value.toFixed(cardDecimals(props.decimals)))

const premiumText = computed(() => premiumValue.value.toFixed(cardDecimals(props.decimals)))

const showCoverage = computed(() => coverageValue.value > 0)

const showPremium = computed(() => premiumValue.value > 0)

const daysLeftValue = computed(() => {
  const n = Number(props.daysLeft)
  if (!Number.isFinite(n) || n < 0) return -1
  return Math.floor(n)
})

const showDaysLeft = computed(() => resolvedStatus.value === 'active' && daysLeftValue.value >= 0)

const daysLeftText = computed(() => t('insuranceCard.daysLeft').replace('{days}', String(daysLeftValue.value)))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('insuranceCard.title'), props.policyName, props.policyNo, statusText.value].filter(Boolean).join(' ')
})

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
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-insurance-card', $themed: false, $title: name);

@include see-card-statuses(
  '.see-insurance-card',
  muted,
  (
    pending: warning,
    active: success,
    surrendered: danger
  ),
  $themed: false
);

@include see-card-number('.see-insurance-card', $themed: false);

@include see-card-meta-panel('.see-insurance-card');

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
  @include see-card-row;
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

@include see-card-single-action('.see-insurance-card', active, $fixed: true);
</style>
