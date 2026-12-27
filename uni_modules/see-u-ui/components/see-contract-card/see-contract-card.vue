<template>
  <view
    class="see-contract-card"
    :class="['see-contract-card--' + resolvedStatus, { 'see-contract-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-contract-card__header">
      <text class="see-contract-card__name">{{ name }}</text>
      <text class="see-contract-card__status">{{ statusText }}</text>
    </view>
    <view v-if="contractNo" class="see-contract-card__no-row">
      <text class="see-contract-card__no">{{ t('contractCard.contractNo') }} {{ contractNo }}</text>
      <view v-if="canCopy" class="see-contract-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-contract-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="party || startDate || endDate || showAmount" class="see-contract-card__meta">
      <view v-if="party" class="see-contract-card__meta-row">
        <text class="see-contract-card__label">{{ t('contractCard.party') }}</text>
        <text class="see-contract-card__meta-text">{{ party }}</text>
      </view>
      <view v-if="startDate || endDate" class="see-contract-card__meta-row">
        <text class="see-contract-card__label">{{ t('contractCard.period') }}</text>
        <text class="see-contract-card__meta-text">{{ startDate }} ~ {{ endDate }}</text>
      </view>
      <view v-if="showAmount" class="see-contract-card__meta-row">
        <text class="see-contract-card__label">{{ t('contractCard.amount') }}</text>
        <text class="see-contract-card__amount">{{ currency }}{{ amountText }}</text>
      </view>
    </view>
    <view v-if="showProgress" class="see-contract-card__progress">
      <view class="see-contract-card__track">
        <view class="see-contract-card__bar" :style="{ width: progressValue + '%' }" />
      </view>
      <text class="see-contract-card__progress-text">{{ progressText }}</text>
    </view>
    <view v-if="isShowButton" class="see-contract-card__footer">
      <view
        class="see-contract-card__button"
        :class="{ 'see-contract-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedButton"
        @tap.stop="handleAction"
      >
        <text class="see-contract-card__button-text">{{ resolvedButton }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeContractCard 合同卡片
 * @description 合同卡片：展示合同名称、合同编号（可复制）、签约方、合同起止日期、合同金额与签署进度，支持草稿/待签署/生效中/已到期/已终止状态与操作按钮。
 * @tutorial https://www.seeuui.cn/components/contract-card/
 */
import { computed } from 'vue'
import { useSingleActionCard, useCardCopy } from '../../utils/shared/record-card'
import { cardDecimals, toAmount } from '../../utils/shared/card-values'
import type { SeeContractCardEmits, SeeContractCardExpose, SeeContractCardProps } from './type'

defineOptions({ name: 'SeeContractCard' })

const props = withDefaults(defineProps<SeeContractCardProps>(), {
  name: '',
  contractNo: '',
  party: '',
  startDate: '',
  endDate: '',
  amount: 0,
  decimals: 2,
  currency: '¥',
  signProgress: 0,
  status: 'draft',
  buttonText: '',
  copyText: '',
  isCopyable: true,
  isShowButton: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeContractCardEmits>()
const { t, resolvedStatus, statusText, handleClick, resolvedButton, handleAction } = useSingleActionCard(props, emit, 'contractCard', 'draft', {
  draft: 'edit',
  pending: 'sign',
  active: 'view',
  expired: 'renew',
  terminated: 'detail'
})
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'contractNo', () => t('contractCard.copy'))

const amountValue = computed(() => toAmount(props.amount))

const amountText = computed(() => amountValue.value.toFixed(cardDecimals(props.decimals)))

const showAmount = computed(() => amountValue.value > 0)

const progressValue = computed(() => {
  const n = Number(props.signProgress)
  if (!Number.isFinite(n)) return 0
  return Math.min(100, Math.max(0, Math.floor(n)))
})

const showProgress = computed(() => resolvedStatus.value === 'pending')

const progressText = computed(() => t('contractCard.signProgress').replace('{percent}', String(progressValue.value)))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('contractCard.title'), props.name, props.contractNo, statusText.value].filter(Boolean).join(' ')
})

defineExpose<SeeContractCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get amount() {
    return amountValue.value
  },
  get signProgress() {
    return progressValue.value
  },
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-contract-card', $themed: false, $title: name);

@include see-card-statuses(
  '.see-contract-card',
  muted,
  (
    pending: warning,
    active: success,
    terminated: danger
  ),
  $themed: false
);

@include see-card-number('.see-contract-card', $themed: false);

@include see-card-meta-panel('.see-contract-card');

.see-contract-card__amount {
  font-size: 28rpx;
  font-weight: 600;
  color: #1d2129;
}

.see-contract-card__progress {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-contract-card__track {
  overflow: hidden;
  flex: 1;
  height: 12rpx;
  border-radius: 999rpx;
  background: #f2f3f5;
}

.see-contract-card__bar {
  height: 100%;
  border-radius: 999rpx;
  background: #ff7d00;
}

.see-contract-card__progress-text {
  flex-shrink: 0;
  font-size: 24rpx;
  color: #4e5969;
}

.see-contract-card__footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}

@include see-card-single-action('.see-contract-card', pending);
</style>
