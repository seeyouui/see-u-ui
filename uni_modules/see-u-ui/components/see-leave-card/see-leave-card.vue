<template>
  <view
    class="see-leave-card"
    :class="['see-leave-card--' + resolvedStatus, { 'see-leave-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-leave-card__header">
      <text class="see-leave-card__title">{{ title }}</text>
      <text class="see-leave-card__status">{{ statusText }}</text>
    </view>
    <view v-if="leaveNo" class="see-leave-card__no-row">
      <text class="see-leave-card__no">{{ t('leaveCard.leaveNo') }} {{ leaveNo }}</text>
      <view v-if="canCopy" class="see-leave-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-leave-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="applicant" class="see-leave-card__meta-row see-leave-card__applicant">
      <text class="see-leave-card__label">{{ t('leaveCard.applicant') }}</text>
      <text class="see-leave-card__meta-text">{{ applicant }}</text>
    </view>
    <view v-if="startTime || endTime || duration" class="see-leave-card__time">
      <view class="see-leave-card__time-col">
        <text class="see-leave-card__label">{{ t('leaveCard.startTime') }}</text>
        <text class="see-leave-card__time-text">{{ startTime || '-' }}</text>
      </view>
      <view class="see-leave-card__duration">
        <text class="see-leave-card__duration-text">{{ duration }}</text>
        <view class="see-leave-card__duration-line" />
      </view>
      <view class="see-leave-card__time-col see-leave-card__time-col--end">
        <text class="see-leave-card__label">{{ t('leaveCard.endTime') }}</text>
        <text class="see-leave-card__time-text">{{ endTime || '-' }}</text>
      </view>
    </view>
    <text v-if="reason" class="see-leave-card__reason">{{ t('leaveCard.reason') }}：{{ reason }}</text>
    <view v-if="showActions" class="see-leave-card__footer">
      <template v-if="isPending && isApprover">
        <view
          class="see-leave-card__button see-leave-card__button--reject"
          :class="{ 'see-leave-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedReject"
          @tap.stop="handleReject"
        >
          <text class="see-leave-card__button-text see-leave-card__button-text--reject">{{ resolvedReject }}</text>
        </view>
        <view
          class="see-leave-card__button see-leave-card__button--primary"
          :class="{ 'see-leave-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedApprove"
          @tap.stop="handleApprove"
        >
          <text class="see-leave-card__button-text see-leave-card__button-text--primary">{{ resolvedApprove }}</text>
        </view>
      </template>
      <view
        v-else-if="isPending"
        class="see-leave-card__button see-leave-card__button--withdraw"
        :class="{ 'see-leave-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedWithdraw"
        @tap.stop="handleWithdraw"
      >
        <text class="see-leave-card__button-text see-leave-card__button-text--withdraw">{{ resolvedWithdraw }}</text>
      </view>
      <view
        v-else
        class="see-leave-card__button"
        :class="{ 'see-leave-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-leave-card__button-text">{{ resolvedDetail }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeLeaveCard 请假卡片
 * @description 请假卡片：展示请假类型/标题、请假单号（可复制）、申请人、开始/结束时间与请假时长、请假事由，支持待审批/已通过/已驳回/已撤销状态；待审批时申请人视角显示撤销按钮，审批人视角显示驳回与同意按钮，其他状态显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/leave-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { LeaveCardStatus, SeeLeaveCardEmits, SeeLeaveCardExpose, SeeLeaveCardProps } from './type'

defineOptions({ name: 'SeeLeaveCard' })

const props = withDefaults(defineProps<SeeLeaveCardProps>(), {
  title: '',
  leaveNo: '',
  applicant: '',
  startTime: '',
  endTime: '',
  duration: '',
  reason: '',
  status: 'pending',
  isApprover: false,
  withdrawText: '',
  approveText: '',
  rejectText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeLeaveCardEmits>()
const { t } = useI18n()

const STATUSES: LeaveCardStatus[] = ['pending', 'approved', 'rejected', 'canceled']

const resolvedStatus = computed<LeaveCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'pending'))

const isPending = computed(() => resolvedStatus.value === 'pending')

const showActions = computed(() => props.isShowActions)

const statusText = computed(() => {
  const map: Record<LeaveCardStatus, string> = {
    pending: 'leaveCard.statusPending',
    approved: 'leaveCard.statusApproved',
    rejected: 'leaveCard.statusRejected',
    canceled: 'leaveCard.statusCanceled'
  }
  return t(map[resolvedStatus.value])
})

const resolvedWithdraw = computed(() => props.withdrawText || t('leaveCard.withdraw'))

const resolvedApprove = computed(() => props.approveText || t('leaveCard.approve'))

const resolvedReject = computed(() => props.rejectText || t('leaveCard.reject'))

const resolvedDetail = computed(() => props.detailText || t('leaveCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('leaveCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.leaveNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('leaveCard.title'), props.title, props.leaveNo, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleWithdraw = () => {
  if (props.isDisabled || !isPending.value || props.isApprover) return
  emit('onWithdraw')
}

const handleApprove = () => {
  if (props.isDisabled || !isPending.value || !props.isApprover) return
  emit('onApprove')
}

const handleReject = () => {
  if (props.isDisabled || !isPending.value || !props.isApprover) return
  emit('onReject')
}

const handleDetail = () => {
  if (props.isDisabled || isPending.value) return
  emit('onDetail', resolvedStatus.value)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const no = String(props.leaveNo)
  uni.setClipboardData({
    data: no,
    success: () => emit('onCopy', no)
  })
}

defineExpose<SeeLeaveCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  withdraw: handleWithdraw,
  approve: handleApprove,
  reject: handleReject,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-leave-card');

.see-leave-card__title {
  @include see-card-title;
}

.see-leave-card__status {
  @include see-card-status;
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-leave-card--approved .see-leave-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-leave-card--rejected .see-leave-card__status {
  color: var(--see-error-dark, #f53f3f);
  background: var(--see-error-light, #ffece8);
}

.see-leave-card--canceled .see-leave-card__status {
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

@include see-card-number('.see-leave-card');

.see-leave-card__meta-row {
  @include see-card-row;
}

.see-leave-card__applicant {
  margin-top: 20rpx;
}

.see-leave-card__label {
  @include see-card-label;
}

.see-leave-card__meta-text {
  @include see-card-text;
}

.see-leave-card__time {
  @include see-card-time-panel;
}

@include see-card-time-columns('.see-leave-card');

.see-leave-card__time-text {
  @include see-card-time-text;
}

@include see-card-duration('.see-leave-card');

.see-leave-card__reason {
  @include see-card-description;
}

@include see-card-actions('.see-leave-card');

.see-leave-card__button--withdraw,
.see-leave-card__button--reject {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-leave-card__button-text--withdraw,
.see-leave-card__button-text--reject {
  color: var(--see-content-color, #4e5969);
}

@include see-card-button-states('.see-leave-card');
</style>
