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
    <view v-if="isShowActions" class="see-overtime-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-overtime-card__button"
        :class="[button.buttonClass, { 'see-overtime-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-overtime-card__button-text" :class="button.textClass">{{ button.label }}</text>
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
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import type { OvertimeCardCompensation, SeeOvertimeCardEmits, SeeOvertimeCardExpose, SeeOvertimeCardProps } from './type'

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
const card = useRecordCard(props, emit, 'overtimeCard', ['pending', 'approved', 'rejected', 'canceled'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'overtimeNo', () => t('overtimeCard.copy'))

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

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('overtimeCard.title'), props.title, props.overtimeNo, statusText.value].filter(Boolean).join(' ')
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

defineExpose<SeeOvertimeCardExpose>({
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

@include see-card-frame('.see-overtime-card', $title: title);

@include see-card-statuses(
  '.see-overtime-card',
  warning,
  (
    approved: success,
    rejected: danger,
    canceled: muted
  )
);

@include see-card-number('.see-overtime-card');

@include see-card-meta-rows('.see-overtime-card', null) {
  .see-overtime-card__applicant {
    margin-top: 20rpx;
  }

  .see-overtime-card__compensation {
    margin-top: 16rpx;
  }

  .see-overtime-card__compensation-text {
    color: var(--see-primary, #165dff);
  }
}

.see-overtime-card__compensation .see-overtime-card__compensation-text {
  color: var(--see-primary, #165dff);
}

@include see-card-time('.see-overtime-card');

.see-overtime-card__reason {
  @include see-card-description;
}

@include see-card-actions('.see-overtime-card', withdraw reject);

@include see-card-button-states('.see-overtime-card');
</style>
