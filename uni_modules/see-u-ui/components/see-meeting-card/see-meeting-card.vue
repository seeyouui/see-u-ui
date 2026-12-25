<template>
  <view
    class="see-meeting-card"
    :class="['see-meeting-card--' + resolvedStatus, { 'see-meeting-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-meeting-card__header">
      <text class="see-meeting-card__title">{{ title }}</text>
      <text class="see-meeting-card__status">{{ statusText }}</text>
    </view>
    <view v-if="meetingNo" class="see-meeting-card__no-row">
      <text class="see-meeting-card__no">{{ t('meetingCard.meetingNo') }} {{ meetingNo }}</text>
      <view v-if="canCopy" class="see-meeting-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-meeting-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="startTime || endTime || duration" class="see-meeting-card__time">
      <view class="see-meeting-card__time-col">
        <text class="see-meeting-card__label">{{ t('meetingCard.startTime') }}</text>
        <text class="see-meeting-card__time-text">{{ startTime || '-' }}</text>
      </view>
      <view class="see-meeting-card__duration">
        <text class="see-meeting-card__duration-text">{{ duration }}</text>
        <view class="see-meeting-card__duration-line" />
      </view>
      <view class="see-meeting-card__time-col see-meeting-card__time-col--end">
        <text class="see-meeting-card__label">{{ t('meetingCard.endTime') }}</text>
        <text class="see-meeting-card__time-text">{{ endTime || '-' }}</text>
      </view>
    </view>
    <view v-if="organizer" class="see-meeting-card__meta-row">
      <text class="see-meeting-card__label">{{ t('meetingCard.organizer') }}</text>
      <text class="see-meeting-card__meta-text">{{ organizer }}</text>
    </view>
    <view v-if="locationText" class="see-meeting-card__meta-row">
      <text class="see-meeting-card__label">{{ t('meetingCard.location') }}</text>
      <view class="see-meeting-card__location">
        <text v-if="isOnline && location" class="see-meeting-card__online">{{ t('meetingCard.online') }}</text>
        <text class="see-meeting-card__meta-text">{{ locationText }}</text>
      </view>
    </view>
    <view v-if="attendeeText" class="see-meeting-card__meta-row">
      <text class="see-meeting-card__label">{{ t('meetingCard.attendees') }}</text>
      <text class="see-meeting-card__meta-text">{{ attendeeText }}</text>
    </view>
    <view v-if="showActions" class="see-meeting-card__footer">
      <view
        v-if="isUpcoming"
        class="see-meeting-card__button see-meeting-card__button--cancel"
        :class="{ 'see-meeting-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedCancel"
        @tap.stop="handleCancel"
      >
        <text class="see-meeting-card__button-text see-meeting-card__button-text--cancel">{{ resolvedCancel }}</text>
      </view>
      <view
        v-if="isUpcoming || isOngoing"
        class="see-meeting-card__button see-meeting-card__button--primary"
        :class="{ 'see-meeting-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedJoin"
        @tap.stop="handleJoin"
      >
        <text class="see-meeting-card__button-text see-meeting-card__button-text--primary">{{ resolvedJoin }}</text>
      </view>
      <view
        v-else
        class="see-meeting-card__button"
        :class="{ 'see-meeting-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-meeting-card__button-text">{{ resolvedDetail }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeMeetingCard 会议卡片
 * @description 会议卡片：展示会议标题、会议号（可复制）、组织者、开始/结束时间与会议时长、会议室/地点（或线上会议标记）、参会人数，支持未开始/进行中/已结束/已取消状态；未开始时显示取消与加入/签到按钮，进行中显示加入/签到按钮，已结束与已取消显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/meeting-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { MeetingCardStatus, SeeMeetingCardEmits, SeeMeetingCardExpose, SeeMeetingCardProps } from './type'

defineOptions({ name: 'SeeMeetingCard' })

const props = withDefaults(defineProps<SeeMeetingCardProps>(), {
  title: '',
  meetingNo: '',
  organizer: '',
  startTime: '',
  endTime: '',
  duration: '',
  location: '',
  isOnline: false,
  attendeeCount: '',
  status: 'upcoming',
  joinText: '',
  cancelText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeMeetingCardEmits>()
const { t } = useI18n()

const STATUSES: MeetingCardStatus[] = ['upcoming', 'ongoing', 'ended', 'canceled']

const resolvedStatus = computed<MeetingCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'upcoming'))

const isUpcoming = computed(() => resolvedStatus.value === 'upcoming')

const isOngoing = computed(() => resolvedStatus.value === 'ongoing')

const showActions = computed(() => props.isShowActions)

const statusText = computed(() => {
  const map: Record<MeetingCardStatus, string> = {
    upcoming: 'meetingCard.statusUpcoming',
    ongoing: 'meetingCard.statusOngoing',
    ended: 'meetingCard.statusEnded',
    canceled: 'meetingCard.statusCanceled'
  }
  return t(map[resolvedStatus.value])
})

const locationText = computed(() => {
  if (props.location) return props.location
  return props.isOnline ? t('meetingCard.online') : ''
})

const attendeeText = computed(() => {
  const count = props.attendeeCount
  if (count === '' || count === null || count === undefined) return ''
  if (typeof count === 'number') {
    if (!Number.isFinite(count) || count < 0) return ''
    return Math.floor(count) + ' ' + t('meetingCard.attendeeUnit')
  }
  return String(count)
})

const resolvedJoin = computed(() => props.joinText || (props.isOnline ? t('meetingCard.join') : t('meetingCard.checkIn')))

const resolvedCancel = computed(() => props.cancelText || t('meetingCard.cancel'))

const resolvedDetail = computed(() => props.detailText || t('meetingCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('meetingCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.meetingNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('meetingCard.title'), props.title, props.meetingNo, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleJoin = () => {
  if (props.isDisabled || !(isUpcoming.value || isOngoing.value)) return
  emit('onJoin', resolvedStatus.value)
}

const handleCancel = () => {
  if (props.isDisabled || !isUpcoming.value) return
  emit('onCancel')
}

const handleDetail = () => {
  if (props.isDisabled || isUpcoming.value || isOngoing.value) return
  emit('onDetail', resolvedStatus.value)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const no = String(props.meetingNo)
  uni.setClipboardData({
    data: no,
    success: () => emit('onCopy', no)
  })
}

defineExpose<SeeMeetingCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  join: handleJoin,
  cancel: handleCancel,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-meeting-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-meeting-card--disabled {
  opacity: 0.55;
}

.see-meeting-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-meeting-card__title {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-meeting-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-meeting-card--ongoing .see-meeting-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-meeting-card--ended .see-meeting-card__status,
.see-meeting-card--canceled .see-meeting-card__status {
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-meeting-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-meeting-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-meeting-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-meeting-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

.see-meeting-card__time {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 20rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}

.see-meeting-card__time-col {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}

.see-meeting-card__time-col--end {
  align-items: flex-end;
  text-align: right;
}

.see-meeting-card__time-text {
  overflow: hidden;
  max-width: 100%;
  font-size: 26rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-meeting-card__duration {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
  max-width: 40%;
}

.see-meeting-card__duration-text {
  font-size: 22rpx;
  color: var(--see-primary, #165dff);
}

.see-meeting-card__duration-line {
  width: 80rpx;
  height: 2rpx;
  background: var(--see-border-three-color, #c9cdd4);
}

.see-meeting-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 16rpx;
}

.see-meeting-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-meeting-card__location {
  display: flex;
  overflow: hidden;
  align-items: center;
  gap: 8rpx;
  min-width: 0;
}

.see-meeting-card__online {
  flex-shrink: 0;
  padding: 2rpx 10rpx;
  border-radius: 6rpx;
  font-size: 20rpx;
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-meeting-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-meeting-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-meeting-card__button {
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

.see-meeting-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-meeting-card__button--cancel {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-meeting-card__button-text--cancel {
  color: var(--see-content-color, #4e5969);
}

.see-meeting-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-meeting-card__button-text--primary {
  color: #fff;
}

.see-meeting-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-meeting-card__button--disabled .see-meeting-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
