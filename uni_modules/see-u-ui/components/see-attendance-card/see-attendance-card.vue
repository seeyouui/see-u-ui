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
    <view v-if="isShowActions" class="see-attendance-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-attendance-card__button"
        :class="[button.buttonClass, { 'see-attendance-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-attendance-card__button-text" :class="button.textClass">{{ button.label }}</text>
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
import { useRecordCard } from '../../utils/shared/record-card'
import type { SeeAttendanceCardEmits, SeeAttendanceCardExpose, SeeAttendanceCardProps } from './type'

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
const card = useRecordCard(props, emit, 'attendanceCard', ['pending', 'normal', 'late', 'early', 'absent', 'leave'])
const { t, resolvedStatus, statusText, handleClick } = card

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('attendanceCard.title'), props.title, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    clockIn: () => emit('onClockIn'),
    clockOut: () => emit('onClockOut'),
    supplement: (status) => emit('onSupplement', status),
    appeal: (status) => emit('onAppeal', status),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status === 'pending') return [[props.clockInTime ? 'clockOut' : 'clockIn', 'primary']]
    if (status === 'late' || status === 'early' || status === 'absent') return ['supplement', ['appeal', 'primary']]
    return [['detail', 'plain']]
  },
  { clockIn: () => 'clockInAction', clockOut: () => 'clockOutAction' }
)

defineExpose<SeeAttendanceCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  clockIn: () => run('clockIn'),
  clockOut: () => run('clockOut'),
  supplement: () => run('supplement'),
  appeal: () => run('appeal')
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-attendance-card', $title: title);

@include see-card-statuses(
  '.see-attendance-card',
  primary,
  (
    normal: success,
    late early: warning,
    absent: danger,
    leave: muted
  )
);

.see-attendance-card__location {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-attendance-card__location-text {
  @include see-card-text;
}

@include see-card-time('.see-attendance-card', 20rpx, $size: 32rpx) {
  .see-attendance-card__time-text--late,
  .see-attendance-card__time-text--early {
    color: var(--see-warning-dark, #ff7d00);
  }
}

.see-attendance-card__label {
  @include see-card-label;
}

.see-attendance-card__note {
  @include see-card-description;
}

@include see-card-actions('.see-attendance-card', supplement);

@include see-card-button-states('.see-attendance-card');
</style>
