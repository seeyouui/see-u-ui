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
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-trip-card');

.see-trip-card__title {
  @include see-card-title;
}

.see-trip-card__status {
  @include see-card-status;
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

@include see-card-number('.see-trip-card');

.see-trip-card__meta-row {
  @include see-card-row;
  margin-top: 12rpx;
}

.see-trip-card__applicant {
  margin-top: 20rpx;
}

.see-trip-card__label {
  @include see-card-label;
}

.see-trip-card__meta-text {
  @include see-card-text;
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
  @include see-card-row;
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
  @include see-card-time-panel;
}

@include see-card-time-columns('.see-trip-card');

.see-trip-card__time-text {
  @include see-card-time-text;
}

@include see-card-duration('.see-trip-card');

.see-trip-card__reason {
  @include see-card-description;
}

@include see-card-actions('.see-trip-card');

.see-trip-card__button--withdraw,
.see-trip-card__button--reject {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-trip-card__button-text--withdraw,
.see-trip-card__button-text--reject {
  color: var(--see-content-color, #4e5969);
}

@include see-card-button-states('.see-trip-card');
</style>
