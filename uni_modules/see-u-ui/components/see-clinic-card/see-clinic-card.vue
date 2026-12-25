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
    <view v-if="showActions" class="see-clinic-card__footer">
      <template v-if="resolvedStatus === 'booked'">
        <view
          class="see-clinic-card__button see-clinic-card__button--cancel"
          :class="{ 'see-clinic-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedCancel"
          @tap.stop="handleCancel"
        >
          <text class="see-clinic-card__button-text see-clinic-card__button-text--cancel">{{ resolvedCancel }}</text>
        </view>
        <view
          class="see-clinic-card__button see-clinic-card__button--primary"
          :class="{ 'see-clinic-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedCheckIn"
          @tap.stop="handleCheckIn"
        >
          <text class="see-clinic-card__button-text see-clinic-card__button-text--primary">{{ resolvedCheckIn }}</text>
        </view>
      </template>
      <view
        v-else-if="resolvedStatus === 'waiting'"
        class="see-clinic-card__button see-clinic-card__button--primary"
        :class="{ 'see-clinic-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedViewQueue"
        @tap.stop="handleViewQueue"
      >
        <text class="see-clinic-card__button-text see-clinic-card__button-text--primary">{{ resolvedViewQueue }}</text>
      </view>
      <view
        v-else-if="resolvedStatus === 'inProgress'"
        class="see-clinic-card__button see-clinic-card__button--detail"
        :class="{ 'see-clinic-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-clinic-card__button-text see-clinic-card__button-text--detail">{{ resolvedDetail }}</text>
      </view>
      <template v-else-if="resolvedStatus === 'completed'">
        <view
          class="see-clinic-card__button see-clinic-card__button--rebook"
          :class="{ 'see-clinic-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedRebook"
          @tap.stop="handleRebook"
        >
          <text class="see-clinic-card__button-text see-clinic-card__button-text--rebook">{{ resolvedRebook }}</text>
        </view>
        <view
          class="see-clinic-card__button see-clinic-card__button--primary"
          :class="{ 'see-clinic-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedReport"
          @tap.stop="handleReport"
        >
          <text class="see-clinic-card__button-text see-clinic-card__button-text--primary">{{ resolvedReport }}</text>
        </view>
      </template>
      <template v-else>
        <view
          class="see-clinic-card__button see-clinic-card__button--detail"
          :class="{ 'see-clinic-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedDetail"
          @tap.stop="handleDetail"
        >
          <text class="see-clinic-card__button-text see-clinic-card__button-text--detail">{{ resolvedDetail }}</text>
        </view>
        <view
          class="see-clinic-card__button see-clinic-card__button--primary"
          :class="{ 'see-clinic-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedRebook"
          @tap.stop="handleRebook"
        >
          <text class="see-clinic-card__button-text see-clinic-card__button-text--primary">{{ resolvedRebook }}</text>
        </view>
      </template>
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
import { useI18n } from '../../locale'
import type { ClinicCardStatus, SeeClinicCardEmits, SeeClinicCardExpose, SeeClinicCardProps } from './type'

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
const { t } = useI18n()

const STATUSES: ClinicCardStatus[] = ['booked', 'waiting', 'inProgress', 'completed', 'canceled', 'missed']

const resolvedStatus = computed<ClinicCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'booked'))

const showActions = computed(() => props.isShowActions)

const isPresent = (v: unknown) => v !== '' && v !== null && v !== undefined && !(typeof v === 'number' && !Number.isFinite(v))

const parseNumber = (v: unknown): number | null => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  if (typeof v !== 'string') return null
  const text = v.trim()
  if (!text) return null
  const num = Number(text)
  return Number.isFinite(num) ? num : null
}

const feeText = computed(() => {
  const v = props.fee
  if (!isPresent(v)) return ''
  const num = parseNumber(v)
  if (num !== null) return num < 0 ? '' : props.currency + num.toFixed(2)
  return typeof v === 'string' ? v.trim() : ''
})

const statusText = computed(() => {
  const map: Record<ClinicCardStatus, string> = {
    booked: 'clinicCard.statusBooked',
    waiting: 'clinicCard.statusWaiting',
    inProgress: 'clinicCard.statusInProgress',
    completed: 'clinicCard.statusCompleted',
    canceled: 'clinicCard.statusCanceled',
    missed: 'clinicCard.statusMissed'
  }
  return t(map[resolvedStatus.value])
})

const resolvedCancel = computed(() => props.cancelText || t('clinicCard.cancel'))

const resolvedCheckIn = computed(() => props.checkInText || t('clinicCard.checkIn'))

const resolvedViewQueue = computed(() => props.viewQueueText || t('clinicCard.viewQueue'))

const resolvedDetail = computed(() => props.detailText || t('clinicCard.detail'))

const resolvedReport = computed(() => props.reportText || t('clinicCard.report'))

const resolvedRebook = computed(() => props.rebookText || t('clinicCard.rebook'))

const resolvedCopy = computed(() => props.copyText || t('clinicCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.queueNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('clinicCard.title'), props.hospital, props.department, props.queueNo, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleCancel = () => {
  if (props.isDisabled || resolvedStatus.value !== 'booked') return
  emit('onCancel', resolvedStatus.value)
}

const handleCheckIn = () => {
  if (props.isDisabled || resolvedStatus.value !== 'booked') return
  emit('onCheckIn', resolvedStatus.value)
}

const handleViewQueue = () => {
  if (props.isDisabled || resolvedStatus.value !== 'waiting') return
  emit('onViewQueue', resolvedStatus.value)
}

const handleDetail = () => {
  const s = resolvedStatus.value
  if (props.isDisabled || (s !== 'inProgress' && s !== 'canceled' && s !== 'missed')) return
  emit('onDetail', s)
}

const handleReport = () => {
  if (props.isDisabled || resolvedStatus.value !== 'completed') return
  emit('onReport', resolvedStatus.value)
}

const handleRebook = () => {
  const s = resolvedStatus.value
  if (props.isDisabled || (s !== 'completed' && s !== 'canceled' && s !== 'missed')) return
  emit('onRebook', s)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const code = String(props.queueNo)
  uni.setClipboardData({
    data: code,
    success: () => emit('onCopy', code)
  })
}

defineExpose<SeeClinicCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  cancel: handleCancel,
  checkIn: handleCheckIn,
  viewQueue: handleViewQueue,
  report: handleReport,
  rebook: handleRebook,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-clinic-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-clinic-card--disabled {
  opacity: 0.55;
}

.see-clinic-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-clinic-card__hospital-wrap {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
  flex: 1;
}

.see-clinic-card__hospital {
  overflow: hidden;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-clinic-card__department {
  overflow: hidden;
  flex-shrink: 0;
  max-width: 40%;
  padding: 2rpx 12rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-clinic-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-clinic-card--booked .see-clinic-card__status {
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-clinic-card--waiting .see-clinic-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-clinic-card--inProgress .see-clinic-card__status {
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-clinic-card--completed .see-clinic-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-clinic-card--missed .see-clinic-card__status {
  color: var(--see-error-dark, #f53f3f);
  background: var(--see-error-light, #ffece8);
}

.see-clinic-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-clinic-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-clinic-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-clinic-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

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
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-clinic-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-clinic-card__time-row {
  justify-content: space-between;
}

.see-clinic-card__time,
.see-clinic-card__room {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
}

.see-clinic-card__room .see-clinic-card__label {
  min-width: 0;
}

.see-clinic-card__fee-text {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--see-error, #f53f3f);
}

.see-clinic-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-clinic-card__button {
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

.see-clinic-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-clinic-card__button--detail,
.see-clinic-card__button--cancel {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-clinic-card__button-text--detail,
.see-clinic-card__button-text--cancel {
  color: var(--see-content-color, #4e5969);
}

.see-clinic-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-clinic-card__button-text--primary {
  color: #fff;
}

.see-clinic-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-clinic-card__button--disabled .see-clinic-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
