<template>
  <view
    class="see-approval-card"
    :class="['see-approval-card--' + resolvedStatus, { 'see-approval-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-approval-card__header">
      <text class="see-approval-card__title">{{ title }}</text>
      <text class="see-approval-card__status">{{ statusText }}</text>
    </view>
    <view v-if="approvalNo" class="see-approval-card__no-row">
      <text class="see-approval-card__no">{{ t('approvalCard.approvalNo') }} {{ approvalNo }}</text>
      <view v-if="canCopy" class="see-approval-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-approval-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="applicant || applyTime || showAmount" class="see-approval-card__meta">
      <view v-if="applicant" class="see-approval-card__meta-row">
        <text class="see-approval-card__label">{{ t('approvalCard.applicant') }}</text>
        <text class="see-approval-card__meta-text">{{ applicant }}</text>
      </view>
      <view v-if="applyTime" class="see-approval-card__meta-row">
        <text class="see-approval-card__label">{{ t('approvalCard.applyTime') }}</text>
        <text class="see-approval-card__meta-text">{{ applyTime }}</text>
      </view>
      <view v-if="showAmount" class="see-approval-card__meta-row">
        <text class="see-approval-card__label">{{ t('approvalCard.amount') }}</text>
        <text class="see-approval-card__amount">{{ currency }}{{ amountText }}</text>
      </view>
    </view>
    <text v-if="reason" class="see-approval-card__reason">{{ t('approvalCard.reason') }}：{{ reason }}</text>
    <view v-if="showActions" class="see-approval-card__footer">
      <template v-if="isPending">
        <view
          class="see-approval-card__button see-approval-card__button--reject"
          :class="{ 'see-approval-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedReject"
          @tap.stop="handleReject"
        >
          <text class="see-approval-card__button-text see-approval-card__button-text--reject">{{ resolvedReject }}</text>
        </view>
        <view
          class="see-approval-card__button see-approval-card__button--approve"
          :class="{ 'see-approval-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedApprove"
          @tap.stop="handleApprove"
        >
          <text class="see-approval-card__button-text see-approval-card__button-text--approve">{{ resolvedApprove }}</text>
        </view>
      </template>
      <view
        v-else
        class="see-approval-card__button"
        :class="{ 'see-approval-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-approval-card__button-text">{{ resolvedDetail }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeApprovalCard 审批卡片
 * @description 审批卡片：展示审批标题、审批单号（可复制）、申请人、申请时间、金额与申请事由，支持待审批/已通过/已驳回/已撤回状态；待审批时显示驳回与同意按钮，其他状态显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/approval-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { ApprovalCardStatus, SeeApprovalCardEmits, SeeApprovalCardExpose, SeeApprovalCardProps } from './type'

defineOptions({ name: 'SeeApprovalCard' })

const props = withDefaults(defineProps<SeeApprovalCardProps>(), {
  title: '',
  approvalNo: '',
  applicant: '',
  applyTime: '',
  amount: 0,
  decimals: 2,
  currency: '¥',
  reason: '',
  status: 'pending',
  approveText: '',
  rejectText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeApprovalCardEmits>()
const { t } = useI18n()

const STATUSES: ApprovalCardStatus[] = ['pending', 'approved', 'rejected', 'withdrawn']

const resolvedStatus = computed<ApprovalCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'pending'))

const isPending = computed(() => resolvedStatus.value === 'pending')

const showActions = computed(() => props.isShowActions)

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

const statusText = computed(() => {
  const map: Record<ApprovalCardStatus, string> = {
    pending: 'approvalCard.statusPending',
    approved: 'approvalCard.statusApproved',
    rejected: 'approvalCard.statusRejected',
    withdrawn: 'approvalCard.statusWithdrawn'
  }
  return t(map[resolvedStatus.value])
})

const resolvedApprove = computed(() => props.approveText || t('approvalCard.approve'))

const resolvedReject = computed(() => props.rejectText || t('approvalCard.reject'))

const resolvedDetail = computed(() => props.detailText || t('approvalCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('approvalCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.approvalNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('approvalCard.title'), props.title, props.approvalNo, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleApprove = () => {
  if (props.isDisabled || !isPending.value) return
  emit('onApprove')
}

const handleReject = () => {
  if (props.isDisabled || !isPending.value) return
  emit('onReject')
}

const handleDetail = () => {
  if (props.isDisabled) return
  emit('onDetail', resolvedStatus.value)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const no = String(props.approvalNo)
  uni.setClipboardData({
    data: no,
    success: () => emit('onCopy', no)
  })
}

defineExpose<SeeApprovalCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get amount() {
    return amountValue.value
  },
  approve: handleApprove,
  reject: handleReject,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-approval-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-approval-card--disabled {
  opacity: 0.55;
}

.see-approval-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-approval-card__title {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: #1d2129;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-approval-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #ff7d00;
  background: #fff7e8;
}

.see-approval-card--approved .see-approval-card__status {
  color: #00b42a;
  background: #e8ffea;
}

.see-approval-card--rejected .see-approval-card__status {
  color: #f53f3f;
  background: #ffece8;
}

.see-approval-card--withdrawn .see-approval-card__status {
  color: #86909c;
  background: #f2f3f5;
}

.see-approval-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-approval-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: #4e5969;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-approval-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid #c9cdd4;
  border-radius: 6rpx;
}

.see-approval-card__copy-text {
  font-size: 20rpx;
  color: #4e5969;
}

.see-approval-card__meta {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-top: 20rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: #f7f8fa;
}

.see-approval-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-approval-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: #86909c;
}

.see-approval-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: #4e5969;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-approval-card__amount {
  font-size: 28rpx;
  font-weight: 600;
  color: #1d2129;
}

.see-approval-card__reason {
  display: -webkit-box;
  overflow: hidden;
  margin-top: 16rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  color: #4e5969;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.see-approval-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-approval-card__button {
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

.see-approval-card__button-text {
  font-size: 26rpx;
  color: #165dff;
}

.see-approval-card__button--reject {
  border-color: #c9cdd4;
}

.see-approval-card__button-text--reject {
  color: #4e5969;
}

.see-approval-card__button--approve {
  background: #165dff;
}

.see-approval-card__button-text--approve {
  color: #fff;
}

.see-approval-card__button--disabled {
  border-color: #e5e6eb;
  background: #f2f3f5;
}

.see-approval-card__button--disabled .see-approval-card__button-text {
  color: #c9cdd4;
}
</style>
