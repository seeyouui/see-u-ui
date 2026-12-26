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
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-overtime-card');

.see-overtime-card__title {
  @include see-card-title;
}

.see-overtime-card__status {
  @include see-card-status;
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

@include see-card-number('.see-overtime-card');

.see-overtime-card__meta-row {
  @include see-card-row;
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
  @include see-card-label;
}

.see-overtime-card__meta-text {
  @include see-card-text;
}

.see-overtime-card__compensation .see-overtime-card__compensation-text {
  color: var(--see-primary, #165dff);
}

.see-overtime-card__time {
  @include see-card-time-panel;
}

@include see-card-time-columns('.see-overtime-card');

.see-overtime-card__time-text {
  @include see-card-time-text;
}

@include see-card-duration('.see-overtime-card');

.see-overtime-card__reason {
  @include see-card-description;
}

@include see-card-actions('.see-overtime-card');

.see-overtime-card__button--withdraw,
.see-overtime-card__button--reject {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-overtime-card__button-text--withdraw,
.see-overtime-card__button-text--reject {
  color: var(--see-content-color, #4e5969);
}

@include see-card-button-states('.see-overtime-card');
</style>
