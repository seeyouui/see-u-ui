<template>
  <view
    class="see-clinic-card"
    :class="['see-clinic-card--' + resolvedStatus, { 'see-clinic-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-clinic-card__header">
      <view class="see-clinic-card__hospital-wrap">
        <text class="see-clinic-card__hospital">{{ hospital }}</text>
        <text v-if="department" class="see-clinic-card__department">{{ department }}</text>
      </view>
      <text class="see-clinic-card__status">{{ statusText }}</text>
    </view>
    <view v-if="queueNo" class="see-clinic-card__no-row">
      <text class="see-clinic-card__no">{{ t('clinicCard.queueNo') }} {{ queueNo }}</text>
      <view v-if="canCopy" class="see-clinic-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-clinic-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="doctorName || doctorTitle" class="see-clinic-card__meta-row see-clinic-card__doctor">
      <text class="see-clinic-card__label">{{ t('clinicCard.doctor') }}</text>
      <view class="see-clinic-card__doctor-info">
        <text v-if="doctorName" class="see-clinic-card__doctor-name">{{ doctorName }}</text>
        <text v-if="doctorTitle" class="see-clinic-card__doctor-title">{{ doctorTitle }}</text>
      </view>
    </view>
    <view v-if="patientName" class="see-clinic-card__meta-row see-clinic-card__patient">
      <text class="see-clinic-card__label">{{ t('clinicCard.patient') }}</text>
      <text class="see-clinic-card__meta-text">{{ patientName }}</text>
    </view>
    <view v-if="appointmentTime || room" class="see-clinic-card__meta-row see-clinic-card__time-row">
      <view v-if="appointmentTime" class="see-clinic-card__time">
        <text class="see-clinic-card__label">{{ t('clinicCard.appointmentTime') }}</text>
        <text class="see-clinic-card__meta-text">{{ appointmentTime }}</text>
      </view>
      <view v-if="room" class="see-clinic-card__room">
        <text class="see-clinic-card__label">{{ t('clinicCard.room') }}</text>
        <text class="see-clinic-card__meta-text">{{ room }}</text>
      </view>
    </view>
    <view v-if="feeText" class="see-clinic-card__meta-row see-clinic-card__fee">
      <text class="see-clinic-card__label">{{ t('clinicCard.fee') }}</text>
      <text class="see-clinic-card__fee-text">{{ feeText }}</text>
    </view>
    <view v-if="isShowActions" class="see-clinic-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-clinic-card__button"
        :class="[button.buttonClass, { 'see-clinic-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-clinic-card__button-text" :class="button.textClass">{{ button.label }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeClinicCard 就诊卡片
 * @description 就诊卡片：展示医院与科室、医生姓名与职称、就诊号/排队号（可复制）、就诊人、就诊时间与诊室/楼层、挂号费，支持已预约/候诊中/就诊中/已完成/已取消/已过号状态；已预约显示取消预约与签到按钮，候诊中显示查看排队按钮，就诊中显示查看详情按钮，已完成显示重新预约与查看报告按钮，已取消与已过号显示查看详情与重新预约按钮。
 * @tutorial https://www.seeuui.cn/components/clinic-card/
 */
import { computed } from 'vue'
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import { formatCardValue } from '../../utils/shared/card-values'
import type { SeeClinicCardEmits, SeeClinicCardExpose, SeeClinicCardProps } from './type'

defineOptions({ name: 'SeeClinicCard' })

const props = withDefaults(defineProps<SeeClinicCardProps>(), {
  hospital: '',
  department: '',
  doctorName: '',
  doctorTitle: '',
  queueNo: '',
  patientName: '',
  appointmentTime: '',
  room: '',
  fee: '',
  currency: '¥',
  status: 'booked',
  cancelText: '',
  checkInText: '',
  viewQueueText: '',
  detailText: '',
  reportText: '',
  rebookText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeClinicCardEmits>()
const card = useRecordCard(props, emit, 'clinicCard', ['booked', 'waiting', 'inProgress', 'completed', 'canceled', 'missed'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'queueNo', () => t('clinicCard.copy'))

const feeText = computed(() => formatCardValue(props.fee, (n) => props.currency + n.toFixed(2)))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('clinicCard.title'), props.hospital, props.department, props.queueNo, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    cancel: (status) => emit('onCancel', status),
    checkIn: (status) => emit('onCheckIn', status),
    viewQueue: (status) => emit('onViewQueue', status),
    detail: (status) => emit('onDetail', status),
    report: (status) => emit('onReport', status),
    rebook: (status) => emit('onRebook', status)
  },
  (status) => {
    if (status === 'booked') return ['cancel', ['checkIn', 'primary']]
    if (status === 'waiting') return [['viewQueue', 'primary']]
    if (status === 'inProgress') return ['detail']
    if (status === 'completed') return ['rebook', ['report', 'primary']]
    return ['detail', ['rebook', 'primary']]
  }
)

defineExpose<SeeClinicCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  cancel: () => run('cancel'),
  checkIn: () => run('checkIn'),
  viewQueue: () => run('viewQueue'),
  report: () => run('report'),
  rebook: () => run('rebook'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-clinic-card');

.see-clinic-card__hospital-wrap {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
  flex: 1;
}

.see-clinic-card__hospital {
  @include see-card-title($flex: false);
}

.see-clinic-card__department {
  @include see-card-badge;
}

@include see-card-statuses(
  '.see-clinic-card',
  muted,
  (
    booked: primary,
    waiting: warning,
    inProgress: primary,
    completed: success,
    missed: danger
  )
);

@include see-card-number('.see-clinic-card');

.see-clinic-card__meta-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 16rpx;
}

.see-clinic-card__doctor {
  margin-top: 20rpx;
}

.see-clinic-card__label {
  flex-shrink: 0;
  min-width: 96rpx;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-clinic-card__doctor-info {
  display: flex;
  align-items: baseline;
  gap: 12rpx;
  min-width: 0;
}

.see-clinic-card__doctor-name {
  overflow: hidden;
  font-size: 28rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-clinic-card__doctor-title {
  @include see-card-text;
}

.see-clinic-card__meta-text {
  @include see-card-text;
}

.see-clinic-card__time-row {
  justify-content: space-between;
}

.see-clinic-card__time,
.see-clinic-card__room {
  @include see-card-field;
}

.see-clinic-card__room .see-clinic-card__label {
  min-width: 0;
}

.see-clinic-card__fee-text {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--see-error, #f53f3f);
}

@include see-card-actions('.see-clinic-card', detail cancel);

@include see-card-button-states('.see-clinic-card');
</style>
