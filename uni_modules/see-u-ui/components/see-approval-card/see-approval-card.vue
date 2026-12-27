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
    <view v-if="isShowActions" class="see-approval-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-approval-card__button"
        :class="[button.buttonClass, { 'see-approval-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-approval-card__button-text" :class="button.textClass">{{ button.label }}</text>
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
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import { cardDecimals, toAmount } from '../../utils/shared/card-values'
import type { SeeApprovalCardEmits, SeeApprovalCardExpose, SeeApprovalCardProps } from './type'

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
const card = useRecordCard(props, emit, 'approvalCard', ['pending', 'approved', 'rejected', 'withdrawn'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'approvalNo', () => t('approvalCard.copy'))

const amountValue = computed(() => toAmount(props.amount))

const amountText = computed(() => amountValue.value.toFixed(cardDecimals(props.decimals)))

const showAmount = computed(() => amountValue.value > 0)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('approvalCard.title'), props.title, props.approvalNo, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    approve: () => emit('onApprove'),
    reject: () => emit('onReject'),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    return status === 'pending' ? ['reject', 'approve'] : [['detail', 'plain']]
  }
)

defineExpose<SeeApprovalCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get amount() {
    return amountValue.value
  },
  approve: () => run('approve'),
  reject: () => run('reject'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-approval-card', $themed: false, $title: title);

@include see-card-statuses(
  '.see-approval-card',
  warning,
  (
    approved: success,
    rejected: danger,
    withdrawn: muted
  ),
  $themed: false
);

@include see-card-number('.see-approval-card', $themed: false);

@include see-card-meta-panel('.see-approval-card');

.see-approval-card__amount {
  font-size: 28rpx;
  font-weight: 600;
  color: #1d2129;
}

.see-approval-card__reason {
  @include see-card-description($themed: false);
}

.see-approval-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

@include see-card-buttons('.see-approval-card', $themed: false);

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

@include see-card-disabled('.see-approval-card', $themed: false);
</style>
