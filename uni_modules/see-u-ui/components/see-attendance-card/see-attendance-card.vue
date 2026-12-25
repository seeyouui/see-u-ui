<template>
  <view
    class="see-attendance-card"
    :class="['see-attendance-card--' + resolvedStatus, { 'see-attendance-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-attendance-card__header">
      <text class="see-attendance-card__title">{{ title }}</text>
      <text class="see-attendance-card__status">{{ statusText }}</text>
    </view>
    <view v-if="location" class="see-attendance-card__location">
      <text class="see-attendance-card__label">{{ t('attendanceCard.location') }}</text>
      <text class="see-attendance-card__location-text">{{ location }}</text>
    </view>
    <view class="see-attendance-card__time">
      <view class="see-attendance-card__time-col">
        <text class="see-attendance-card__label">{{ t('attendanceCard.clockIn') }}</text>
        <text class="see-attendance-card__time-text" :class="{ 'see-attendance-card__time-text--late': resolvedStatus === 'late' }">
          {{ clockInTime || '-' }}
        </text>
      </view>
      <view class="see-attendance-card__duration">
        <text class="see-attendance-card__duration-text">{{ duration }}</text>
        <view class="see-attendance-card__duration-line" />
        <text class="see-attendance-card__label">{{ t('attendanceCard.workDuration') }}</text>
      </view>
      <view class="see-attendance-card__time-col see-attendance-card__time-col--end">
        <text class="see-attendance-card__label">{{ t('attendanceCard.clockOut') }}</text>
        <text class="see-attendance-card__time-text" :class="{ 'see-attendance-card__time-text--early': resolvedStatus === 'early' }">
          {{ clockOutTime || '-' }}
        </text>
      </view>
    </view>
    <text v-if="note" class="see-attendance-card__note">{{ t('attendanceCard.note') }}：{{ note }}</text>
    <view v-if="showActions" class="see-attendance-card__footer">
      <template v-if="needsAppeal">
        <view
          class="see-attendance-card__button see-attendance-card__button--supplement"
          :class="{ 'see-attendance-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedSupplement"
          @tap.stop="handleSupplement"
        >
          <text class="see-attendance-card__button-text see-attendance-card__button-text--supplement">{{ resolvedSupplement }}</text>
        </view>
        <view
          class="see-attendance-card__button see-attendance-card__button--primary"
          :class="{ 'see-attendance-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedAppeal"
          @tap.stop="handleAppeal"
        >
          <text class="see-attendance-card__button-text see-attendance-card__button-text--primary">{{ resolvedAppeal }}</text>
        </view>
      </template>
      <view
        v-else-if="isPending"
        class="see-attendance-card__button see-attendance-card__button--primary"
        :class="{ 'see-attendance-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="pendingActionText"
        @tap.stop="handlePendingAction"
      >
        <text class="see-attendance-card__button-text see-attendance-card__button-text--primary">{{ pendingActionText }}</text>
      </view>
      <view
        v-else
        class="see-attendance-card__button"
        :class="{ 'see-attendance-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-attendance-card__button-text">{{ resolvedDetail }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeAttendanceCard 考勤卡片
 * @description 考勤卡片：展示日期/班次标题、地点/Wi-Fi 标签、上班与下班打卡时间、工作时长与备注，支持待打卡/正常/迟到/早退/缺勤/请假状态；待打卡时未上班打卡显示上班打卡按钮、已上班打卡显示下班打卡按钮，迟到/早退/缺勤显示补卡与申诉按钮，正常与请假显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/attendance-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { AttendanceCardStatus, SeeAttendanceCardEmits, SeeAttendanceCardExpose, SeeAttendanceCardProps } from './type'

defineOptions({ name: 'SeeAttendanceCard' })

const props = withDefaults(defineProps<SeeAttendanceCardProps>(), {
  title: '',
  location: '',
  clockInTime: '',
  clockOutTime: '',
  duration: '',
  note: '',
  status: 'pending',
  clockInText: '',
  clockOutText: '',
  supplementText: '',
  appealText: '',
  detailText: '',
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeAttendanceCardEmits>()
const { t } = useI18n()

const STATUSES: AttendanceCardStatus[] = ['pending', 'normal', 'late', 'early', 'absent', 'leave']

const resolvedStatus = computed<AttendanceCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'pending'))

const isPending = computed(() => resolvedStatus.value === 'pending')

const needsAppeal = computed(() => ['late', 'early', 'absent'].includes(resolvedStatus.value))

const needsClockIn = computed(() => !props.clockInTime)

const showActions = computed(() => props.isShowActions)

const statusText = computed(() => {
  const map: Record<AttendanceCardStatus, string> = {
    pending: 'attendanceCard.statusPending',
    normal: 'attendanceCard.statusNormal',
    late: 'attendanceCard.statusLate',
    early: 'attendanceCard.statusEarly',
    absent: 'attendanceCard.statusAbsent',
    leave: 'attendanceCard.statusLeave'
  }
  return t(map[resolvedStatus.value])
})

const pendingActionText = computed(() =>
  needsClockIn.value ? props.clockInText || t('attendanceCard.clockInAction') : props.clockOutText || t('attendanceCard.clockOutAction')
)

const resolvedSupplement = computed(() => props.supplementText || t('attendanceCard.supplement'))

const resolvedAppeal = computed(() => props.appealText || t('attendanceCard.appeal'))

const resolvedDetail = computed(() => props.detailText || t('attendanceCard.detail'))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('attendanceCard.title'), props.title, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handlePendingAction = () => {
  if (props.isDisabled || !isPending.value) return
  if (needsClockIn.value) emit('onClockIn')
  else emit('onClockOut')
}

const handleClockIn = () => {
  if (props.isDisabled || !isPending.value || !needsClockIn.value) return
  emit('onClockIn')
}

const handleClockOut = () => {
  if (props.isDisabled || !isPending.value || needsClockIn.value) return
  emit('onClockOut')
}

const handleSupplement = () => {
  if (props.isDisabled || !needsAppeal.value) return
  emit('onSupplement', resolvedStatus.value)
}

const handleAppeal = () => {
  if (props.isDisabled || !needsAppeal.value) return
  emit('onAppeal', resolvedStatus.value)
}

const handleDetail = () => {
  if (props.isDisabled || isPending.value || needsAppeal.value) return
  emit('onDetail', resolvedStatus.value)
}

defineExpose<SeeAttendanceCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  clockIn: handleClockIn,
  clockOut: handleClockOut,
  supplement: handleSupplement,
  appeal: handleAppeal
})
</script>

<style lang="scss" scoped>
.see-attendance-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-attendance-card--disabled {
  opacity: 0.55;
}

.see-attendance-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-attendance-card__title {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-attendance-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-attendance-card--normal .see-attendance-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-attendance-card--late .see-attendance-card__status,
.see-attendance-card--early .see-attendance-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-attendance-card--absent .see-attendance-card__status {
  color: var(--see-error-dark, #f53f3f);
  background: var(--see-error-light, #ffece8);
}

.see-attendance-card--leave .see-attendance-card__status {
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-attendance-card__location {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-attendance-card__location-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-attendance-card__time {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 20rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}

.see-attendance-card__time-col {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}

.see-attendance-card__time-col--end {
  align-items: flex-end;
  text-align: right;
}

.see-attendance-card__time-text {
  overflow: hidden;
  max-width: 100%;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-attendance-card__time-text--late,
.see-attendance-card__time-text--early {
  color: var(--see-warning-dark, #ff7d00);
}

.see-attendance-card__duration {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
  max-width: 40%;
}

.see-attendance-card__duration-text {
  font-size: 22rpx;
  color: var(--see-primary, #165dff);
}

.see-attendance-card__duration-line {
  width: 80rpx;
  height: 2rpx;
  background: var(--see-border-three-color, #c9cdd4);
}

.see-attendance-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-attendance-card__note {
  display: -webkit-box;
  overflow: hidden;
  margin-top: 16rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  color: var(--see-content-color, #4e5969);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.see-attendance-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-attendance-card__button {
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

.see-attendance-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-attendance-card__button--supplement {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-attendance-card__button-text--supplement {
  color: var(--see-content-color, #4e5969);
}

.see-attendance-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-attendance-card__button-text--primary {
  color: #fff;
}

.see-attendance-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-attendance-card__button--disabled .see-attendance-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
