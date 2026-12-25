<template>
  <view
    class="see-trip-card"
    :class="['see-trip-card--' + resolvedStatus, { 'see-trip-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-trip-card__header">
      <text class="see-trip-card__title">{{ title }}</text>
      <text class="see-trip-card__status">{{ statusText }}</text>
    </view>
    <view v-if="tripNo" class="see-trip-card__no-row">
      <text class="see-trip-card__no">{{ t('tripCard.tripNo') }} {{ tripNo }}</text>
      <view v-if="canCopy" class="see-trip-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-trip-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="applicant" class="see-trip-card__meta-row see-trip-card__applicant">
      <text class="see-trip-card__label">{{ t('tripCard.applicant') }}</text>
      <text class="see-trip-card__meta-text">{{ applicant }}</text>
    </view>
    <view v-if="departure || destination" class="see-trip-card__route">
      <view class="see-trip-card__city">
        <text class="see-trip-card__label">{{ t('tripCard.departure') }}</text>
        <text class="see-trip-card__city-text">{{ departure || '-' }}</text>
      </view>
      <view class="see-trip-card__route-arrow">
        <text class="see-trip-card__route-arrow-text">→</text>
      </view>
      <view class="see-trip-card__city see-trip-card__city--end">
        <text class="see-trip-card__label">{{ t('tripCard.destination') }}</text>
        <text class="see-trip-card__city-text">{{ destination || '-' }}</text>
      </view>
    </view>
    <view v-if="startDate || endDate || duration" class="see-trip-card__time">
      <view class="see-trip-card__time-col">
        <text class="see-trip-card__label">{{ t('tripCard.startDate') }}</text>
        <text class="see-trip-card__time-text">{{ startDate || '-' }}</text>
      </view>
      <view class="see-trip-card__duration">
        <text class="see-trip-card__duration-text">{{ duration }}</text>
        <view class="see-trip-card__duration-line" />
      </view>
      <view class="see-trip-card__time-col see-trip-card__time-col--end">
        <text class="see-trip-card__label">{{ t('tripCard.endDate') }}</text>
        <text class="see-trip-card__time-text">{{ endDate || '-' }}</text>
      </view>
    </view>
    <view v-if="transport" class="see-trip-card__meta-row see-trip-card__transport">
      <text class="see-trip-card__label">{{ t('tripCard.transport') }}</text>
      <text class="see-trip-card__meta-text">{{ transport }}</text>
    </view>
    <view v-if="budget" class="see-trip-card__meta-row see-trip-card__budget">
      <text class="see-trip-card__label">{{ t('tripCard.budget') }}</text>
      <text class="see-trip-card__budget-text">{{ budget }}</text>
    </view>
    <text v-if="reason" class="see-trip-card__reason">{{ t('tripCard.reason') }}：{{ reason }}</text>
    <view v-if="showActions" class="see-trip-card__footer">
      <template v-if="isPending && isApprover">
        <view
          class="see-trip-card__button see-trip-card__button--reject"
          :class="{ 'see-trip-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedReject"
          @tap.stop="handleReject"
        >
          <text class="see-trip-card__button-text see-trip-card__button-text--reject">{{ resolvedReject }}</text>
        </view>
        <view
          class="see-trip-card__button see-trip-card__button--primary"
          :class="{ 'see-trip-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedApprove"
          @tap.stop="handleApprove"
        >
          <text class="see-trip-card__button-text see-trip-card__button-text--primary">{{ resolvedApprove }}</text>
        </view>
      </template>
      <view
        v-else-if="isPending"
        class="see-trip-card__button see-trip-card__button--withdraw"
        :class="{ 'see-trip-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedWithdraw"
        @tap.stop="handleWithdraw"
      >
        <text class="see-trip-card__button-text see-trip-card__button-text--withdraw">{{ resolvedWithdraw }}</text>
      </view>
      <view
        v-else
        class="see-trip-card__button"
        :class="{ 'see-trip-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-trip-card__button-text">{{ resolvedDetail }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeTripCard 出差卡片
 * @description 出差卡片：展示出差标题、出差单号（可复制）、申请人、出发/目的城市、开始/结束日期与出差天数、交通方式、预算与出差事由，支持待审批/已通过/已驳回/出差中/已完成/已撤销状态；待审批时申请人视角显示撤销按钮，审批人视角显示驳回与同意按钮，其他状态显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/trip-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { SeeTripCardEmits, SeeTripCardExpose, SeeTripCardProps, TripCardStatus } from './type'

defineOptions({ name: 'SeeTripCard' })

const props = withDefaults(defineProps<SeeTripCardProps>(), {
  title: '',
  tripNo: '',
  applicant: '',
  departure: '',
  destination: '',
  startDate: '',
  endDate: '',
  duration: '',
  transport: '',
  budget: '',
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

const emit = defineEmits<SeeTripCardEmits>()
const { t } = useI18n()

const STATUSES: TripCardStatus[] = ['pending', 'approved', 'rejected', 'ongoing', 'completed', 'canceled']

const resolvedStatus = computed<TripCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'pending'))

const isPending = computed(() => resolvedStatus.value === 'pending')

const showActions = computed(() => props.isShowActions)

const statusText = computed(() => {
  const map: Record<TripCardStatus, string> = {
    pending: 'tripCard.statusPending',
    approved: 'tripCard.statusApproved',
    rejected: 'tripCard.statusRejected',
    ongoing: 'tripCard.statusOngoing',
    completed: 'tripCard.statusCompleted',
    canceled: 'tripCard.statusCanceled'
  }
  return t(map[resolvedStatus.value])
})

const resolvedWithdraw = computed(() => props.withdrawText || t('tripCard.withdraw'))

const resolvedApprove = computed(() => props.approveText || t('tripCard.approve'))

const resolvedReject = computed(() => props.rejectText || t('tripCard.reject'))

const resolvedDetail = computed(() => props.detailText || t('tripCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('tripCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.tripNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('tripCard.title'), props.title, props.tripNo, statusText.value].filter(Boolean).join(' ')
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
  const no = String(props.tripNo)
  uni.setClipboardData({
    data: no,
    success: () => emit('onCopy', no)
  })
}

defineExpose<SeeTripCardExpose>({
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
.see-trip-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-trip-card--disabled {
  opacity: 0.55;
}

.see-trip-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-trip-card__title {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-trip-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-trip-card--approved .see-trip-card__status,
.see-trip-card--completed .see-trip-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-trip-card--ongoing .see-trip-card__status {
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-trip-card--rejected .see-trip-card__status {
  color: var(--see-error-dark, #f53f3f);
  background: var(--see-error-light, #ffece8);
}

.see-trip-card--canceled .see-trip-card__status {
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-trip-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-trip-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-trip-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-trip-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

.see-trip-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 12rpx;
}

.see-trip-card__applicant {
  margin-top: 20rpx;
}

.see-trip-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-trip-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-trip-card__budget-text {
  overflow: hidden;
  font-size: 26rpx;
  font-weight: 600;
  color: var(--see-error-dark, #f53f3f);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-trip-card__route {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 16rpx;
}

.see-trip-card__city {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}

.see-trip-card__city--end {
  align-items: flex-end;
  text-align: right;
}

.see-trip-card__city-text {
  overflow: hidden;
  max-width: 100%;
  font-size: 34rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-trip-card__route-arrow {
  flex-shrink: 0;
}

.see-trip-card__route-arrow-text {
  font-size: 30rpx;
  color: var(--see-primary, #165dff);
}

.see-trip-card__time {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 16rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}

.see-trip-card__time-col {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}

.see-trip-card__time-col--end {
  align-items: flex-end;
  text-align: right;
}

.see-trip-card__time-text {
  overflow: hidden;
  max-width: 100%;
  font-size: 26rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-trip-card__duration {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
  max-width: 40%;
}

.see-trip-card__duration-text {
  font-size: 22rpx;
  color: var(--see-primary, #165dff);
}

.see-trip-card__duration-line {
  width: 80rpx;
  height: 2rpx;
  background: var(--see-border-three-color, #c9cdd4);
}

.see-trip-card__reason {
  display: -webkit-box;
  overflow: hidden;
  margin-top: 16rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  color: var(--see-content-color, #4e5969);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.see-trip-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-trip-card__button {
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

.see-trip-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-trip-card__button--withdraw,
.see-trip-card__button--reject {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-trip-card__button-text--withdraw,
.see-trip-card__button-text--reject {
  color: var(--see-content-color, #4e5969);
}

.see-trip-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-trip-card__button-text--primary {
  color: #fff;
}

.see-trip-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-trip-card__button--disabled .see-trip-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
