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
.see-leave-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-leave-card--disabled {
  opacity: 0.55;
}

.see-leave-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-leave-card__title {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-leave-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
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

.see-leave-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-leave-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-leave-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-leave-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

.see-leave-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-leave-card__applicant {
  margin-top: 20rpx;
}

.see-leave-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-leave-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-leave-card__time {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 16rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}

.see-leave-card__time-col {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}

.see-leave-card__time-col--end {
  align-items: flex-end;
  text-align: right;
}

.see-leave-card__time-text {
  overflow: hidden;
  max-width: 100%;
  font-size: 26rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-leave-card__duration {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
  max-width: 40%;
}

.see-leave-card__duration-text {
  font-size: 22rpx;
  color: var(--see-primary, #165dff);
}

.see-leave-card__duration-line {
  width: 80rpx;
  height: 2rpx;
  background: var(--see-border-three-color, #c9cdd4);
}

.see-leave-card__reason {
  display: -webkit-box;
  overflow: hidden;
  margin-top: 16rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  color: var(--see-content-color, #4e5969);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.see-leave-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-leave-card__button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 140rpx;
  padding: 10rpx 28rpx;
  border: 1rpx solid var(--see-primary, #165dff);
  border-radius: 999rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-leave-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-leave-card__button--withdraw,
.see-leave-card__button--reject {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-leave-card__button-text--withdraw,
.see-leave-card__button-text--reject {
  color: var(--see-content-color, #4e5969);
}

.see-leave-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-leave-card__button-text--primary {
  color: #fff;
}

.see-leave-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-leave-card__button--disabled .see-leave-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
