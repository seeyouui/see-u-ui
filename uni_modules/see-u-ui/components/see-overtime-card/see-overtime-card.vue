<template>
  <view
    class="see-overtime-card"
    :class="['see-overtime-card--' + resolvedStatus, { 'see-overtime-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-overtime-card__header">
      <text class="see-overtime-card__title">{{ title }}</text>
      <text class="see-overtime-card__status">{{ statusText }}</text>
    </view>
    <view v-if="overtimeNo" class="see-overtime-card__no-row">
      <text class="see-overtime-card__no">{{ t('overtimeCard.overtimeNo') }} {{ overtimeNo }}</text>
      <view v-if="canCopy" class="see-overtime-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-overtime-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="applicant" class="see-overtime-card__meta-row see-overtime-card__applicant">
      <text class="see-overtime-card__label">{{ t('overtimeCard.applicant') }}</text>
      <text class="see-overtime-card__meta-text">{{ applicant }}</text>
    </view>
    <view v-if="startTime || endTime || hoursText" class="see-overtime-card__time">
      <view class="see-overtime-card__time-col">
        <text class="see-overtime-card__label">{{ t('overtimeCard.startTime') }}</text>
        <text class="see-overtime-card__time-text">{{ startTime || '-' }}</text>
      </view>
      <view class="see-overtime-card__duration">
        <text class="see-overtime-card__duration-text">{{ hoursText }}</text>
        <view class="see-overtime-card__duration-line" />
      </view>
      <view class="see-overtime-card__time-col see-overtime-card__time-col--end">
        <text class="see-overtime-card__label">{{ t('overtimeCard.endTime') }}</text>
        <text class="see-overtime-card__time-text">{{ endTime || '-' }}</text>
      </view>
    </view>
    <view v-if="compensationText" class="see-overtime-card__meta-row see-overtime-card__compensation">
      <text class="see-overtime-card__label">{{ t('overtimeCard.compensation') }}</text>
      <text class="see-overtime-card__meta-text see-overtime-card__compensation-text">{{ compensationText }}</text>
    </view>
    <text v-if="reason" class="see-overtime-card__reason">{{ t('overtimeCard.reason') }}：{{ reason }}</text>
    <view v-if="showActions" class="see-overtime-card__footer">
      <template v-if="isPending && isApprover">
        <view
          class="see-overtime-card__button see-overtime-card__button--reject"
          :class="{ 'see-overtime-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedReject"
          @tap.stop="handleReject"
        >
          <text class="see-overtime-card__button-text see-overtime-card__button-text--reject">{{ resolvedReject }}</text>
        </view>
        <view
          class="see-overtime-card__button see-overtime-card__button--primary"
          :class="{ 'see-overtime-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedApprove"
          @tap.stop="handleApprove"
        >
          <text class="see-overtime-card__button-text see-overtime-card__button-text--primary">{{ resolvedApprove }}</text>
        </view>
      </template>
      <view
        v-else-if="isPending"
        class="see-overtime-card__button see-overtime-card__button--withdraw"
        :class="{ 'see-overtime-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedWithdraw"
        @tap.stop="handleWithdraw"
      >
        <text class="see-overtime-card__button-text see-overtime-card__button-text--withdraw">{{ resolvedWithdraw }}</text>
      </view>
      <view
        v-else
        class="see-overtime-card__button"
        :class="{ 'see-overtime-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-overtime-card__button-text">{{ resolvedDetail }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeOvertimeCard 加班卡片
 * @description 加班卡片：展示加班标题、加班单号（可复制）、申请人、开始/结束时间与加班时长、补偿方式（加班费/调休）与加班事由，支持待审批/已通过/已驳回/已撤销状态；待审批时申请人视角显示撤销按钮，审批人视角显示驳回与同意按钮，其他状态显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/overtime-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { OvertimeCardCompensation, OvertimeCardStatus, SeeOvertimeCardEmits, SeeOvertimeCardExpose, SeeOvertimeCardProps } from './type'

defineOptions({ name: 'SeeOvertimeCard' })

const props = withDefaults(defineProps<SeeOvertimeCardProps>(), {
  title: '',
  overtimeNo: '',
  applicant: '',
  startTime: '',
  endTime: '',
  hours: '',
  compensation: '',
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

const emit = defineEmits<SeeOvertimeCardEmits>()
const { t } = useI18n()

const STATUSES: OvertimeCardStatus[] = ['pending', 'approved', 'rejected', 'canceled']

const resolvedStatus = computed<OvertimeCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'pending'))

const isPending = computed(() => resolvedStatus.value === 'pending')

const showActions = computed(() => props.isShowActions)

const hoursText = computed(() => {
  const h = props.hours
  if (h === '' || h === null || h === undefined) return ''
  if (typeof h === 'number') {
    if (!Number.isFinite(h) || h < 0) return ''
    return h + ' ' + t('overtimeCard.hoursUnit')
  }
  return String(h)
})

const compensationText = computed(() => {
  const c = props.compensation as OvertimeCardCompensation | ''
  if (c === 'pay') return t('overtimeCard.compensationPay')
  if (c === 'compOff') return t('overtimeCard.compensationCompOff')
  return ''
})

const statusText = computed(() => {
  const map: Record<OvertimeCardStatus, string> = {
    pending: 'overtimeCard.statusPending',
    approved: 'overtimeCard.statusApproved',
    rejected: 'overtimeCard.statusRejected',
    canceled: 'overtimeCard.statusCanceled'
  }
  return t(map[resolvedStatus.value])
})

const resolvedWithdraw = computed(() => props.withdrawText || t('overtimeCard.withdraw'))

const resolvedApprove = computed(() => props.approveText || t('overtimeCard.approve'))

const resolvedReject = computed(() => props.rejectText || t('overtimeCard.reject'))

const resolvedDetail = computed(() => props.detailText || t('overtimeCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('overtimeCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.overtimeNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('overtimeCard.title'), props.title, props.overtimeNo, statusText.value].filter(Boolean).join(' ')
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
  const no = String(props.overtimeNo)
  uni.setClipboardData({
    data: no,
    success: () => emit('onCopy', no)
  })
}

defineExpose<SeeOvertimeCardExpose>({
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
.see-overtime-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-overtime-card--disabled {
  opacity: 0.55;
}

.see-overtime-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-overtime-card__title {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-overtime-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-overtime-card--approved .see-overtime-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-overtime-card--rejected .see-overtime-card__status {
  color: var(--see-error-dark, #f53f3f);
  background: var(--see-error-light, #ffece8);
}

.see-overtime-card--canceled .see-overtime-card__status {
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-overtime-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-overtime-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-overtime-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-overtime-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

.see-overtime-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-overtime-card__applicant {
  margin-top: 20rpx;
}

.see-overtime-card__compensation {
  margin-top: 16rpx;
}

.see-overtime-card__compensation-text {
  color: var(--see-primary, #165dff);
}

.see-overtime-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-overtime-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-overtime-card__compensation .see-overtime-card__compensation-text {
  color: var(--see-primary, #165dff);
}

.see-overtime-card__time {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 16rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}

.see-overtime-card__time-col {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}

.see-overtime-card__time-col--end {
  align-items: flex-end;
  text-align: right;
}

.see-overtime-card__time-text {
  overflow: hidden;
  max-width: 100%;
  font-size: 26rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-overtime-card__duration {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
  max-width: 40%;
}

.see-overtime-card__duration-text {
  font-size: 22rpx;
  color: var(--see-primary, #165dff);
}

.see-overtime-card__duration-line {
  width: 80rpx;
  height: 2rpx;
  background: var(--see-border-three-color, #c9cdd4);
}

.see-overtime-card__reason {
  display: -webkit-box;
  overflow: hidden;
  margin-top: 16rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  color: var(--see-content-color, #4e5969);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.see-overtime-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-overtime-card__button {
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

.see-overtime-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-overtime-card__button--withdraw,
.see-overtime-card__button--reject {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-overtime-card__button-text--withdraw,
.see-overtime-card__button-text--reject {
  color: var(--see-content-color, #4e5969);
}

.see-overtime-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-overtime-card__button-text--primary {
  color: #fff;
}

.see-overtime-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-overtime-card__button--disabled .see-overtime-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
