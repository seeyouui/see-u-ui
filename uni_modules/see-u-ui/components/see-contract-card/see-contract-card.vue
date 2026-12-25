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
import { useI18n } from '../../locale'
import type { ContractCardStatus, SeeContractCardEmits, SeeContractCardExpose, SeeContractCardProps } from './type'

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
const { t } = useI18n()

const STATUSES: ContractCardStatus[] = ['draft', 'pending', 'active', 'expired', 'terminated']

const resolvedStatus = computed<ContractCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'draft'))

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

const showAmount = computed(() => amountValue.value > 0)

const progressValue = computed(() => {
  const n = Number(props.signProgress)
  if (!Number.isFinite(n)) return 0
  return Math.min(100, Math.max(0, Math.floor(n)))
})

const showProgress = computed(() => resolvedStatus.value === 'pending')

const progressText = computed(() => t('contractCard.signProgress').replace('{percent}', String(progressValue.value)))

const statusText = computed(() => {
  const map: Record<ContractCardStatus, string> = {
    draft: 'contractCard.statusDraft',
    pending: 'contractCard.statusPending',
    active: 'contractCard.statusActive',
    expired: 'contractCard.statusExpired',
    terminated: 'contractCard.statusTerminated'
  }
  return t(map[resolvedStatus.value])
})

const resolvedButton = computed(() => {
  if (props.buttonText) return props.buttonText
  const map: Record<ContractCardStatus, string> = {
    draft: 'contractCard.edit',
    pending: 'contractCard.sign',
    active: 'contractCard.view',
    expired: 'contractCard.renew',
    terminated: 'contractCard.detail'
  }
  return t(map[resolvedStatus.value])
})

const resolvedCopy = computed(() => props.copyText || t('contractCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.contractNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('contractCard.title'), props.name, props.contractNo, statusText.value].filter(Boolean).join(' ')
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
  const no = String(props.contractNo)
  uni.setClipboardData({
    data: no,
    success: () => emit('onCopy', no)
  })
}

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
.see-contract-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-contract-card--disabled {
  opacity: 0.55;
}

.see-contract-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-contract-card__name {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: #1d2129;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-contract-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #86909c;
  background: #f2f3f5;
}

.see-contract-card--pending .see-contract-card__status {
  color: #ff7d00;
  background: #fff7e8;
}

.see-contract-card--active .see-contract-card__status {
  color: #00b42a;
  background: #e8ffea;
}

.see-contract-card--terminated .see-contract-card__status {
  color: #f53f3f;
  background: #ffece8;
}

.see-contract-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-contract-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: #4e5969;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-contract-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid #c9cdd4;
  border-radius: 6rpx;
}

.see-contract-card__copy-text {
  font-size: 20rpx;
  color: #4e5969;
}

.see-contract-card__meta {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-top: 20rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: #f7f8fa;
}

.see-contract-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-contract-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: #86909c;
}

.see-contract-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: #4e5969;
  text-overflow: ellipsis;
  white-space: nowrap;
}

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

.see-contract-card__button {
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

.see-contract-card__button-text {
  font-size: 26rpx;
  color: #165dff;
}

.see-contract-card--pending .see-contract-card__button {
  background: #165dff;
}

.see-contract-card--pending .see-contract-card__button-text {
  color: #fff;
}

.see-contract-card__button--disabled {
  border-color: #e5e6eb;
  background: #f2f3f5;
}

.see-contract-card__button--disabled .see-contract-card__button-text {
  color: #c9cdd4;
}
</style>
