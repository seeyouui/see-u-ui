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
    <view v-if="isShowActions" class="see-trip-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-trip-card__button"
        :class="[button.buttonClass, { 'see-trip-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-trip-card__button-text" :class="button.textClass">{{ button.label }}</text>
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
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import type { SeeTripCardEmits, SeeTripCardExpose, SeeTripCardProps } from './type'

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
const card = useRecordCard(props, emit, 'tripCard', ['pending', 'approved', 'rejected', 'ongoing', 'completed', 'canceled'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'tripNo', () => t('tripCard.copy'))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('tripCard.title'), props.title, props.tripNo, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    withdraw: () => emit('onWithdraw'),
    approve: () => emit('onApprove'),
    reject: () => emit('onReject'),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status !== 'pending') return [['detail', 'plain']]
    return props.isApprover ? ['reject', ['approve', 'primary']] : ['withdraw']
  }
)

defineExpose<SeeTripCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  withdraw: () => run('withdraw'),
  approve: () => run('approve'),
  reject: () => run('reject'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-trip-card', $title: title);

@include see-card-statuses('.see-trip-card', warning, (approved completed: success, ongoing: primary, rejected: danger, canceled: muted));

@include see-card-number('.see-trip-card');

@include see-card-meta-rows('.see-trip-card') {
  .see-trip-card__applicant {
    margin-top: 20rpx;
  }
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
  @include see-card-time-text(34rpx);
}

.see-trip-card__route-arrow {
  flex-shrink: 0;
}

.see-trip-card__route-arrow-text {
  font-size: 30rpx;
  color: var(--see-primary, #165dff);
}

@include see-card-time('.see-trip-card');

.see-trip-card__reason {
  @include see-card-description;
}

@include see-card-actions('.see-trip-card', withdraw reject);

@include see-card-button-states('.see-trip-card');
</style>
