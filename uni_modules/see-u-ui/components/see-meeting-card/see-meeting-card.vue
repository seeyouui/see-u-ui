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
    <view v-if="isShowActions" class="see-meeting-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-meeting-card__button"
        :class="[button.buttonClass, { 'see-meeting-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-meeting-card__button-text" :class="button.textClass">{{ button.label }}</text>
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
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import type { SeeMeetingCardEmits, SeeMeetingCardExpose, SeeMeetingCardProps } from './type'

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
const card = useRecordCard(props, emit, 'meetingCard', ['upcoming', 'ongoing', 'ended', 'canceled'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'meetingNo', () => t('meetingCard.copy'))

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

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('meetingCard.title'), props.title, props.meetingNo, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    join: (status) => emit('onJoin', status),
    cancel: () => emit('onCancel'),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status === 'upcoming') return ['cancel', ['join', 'primary']]
    if (status === 'ongoing') return [['join', 'primary']]
    return [['detail', 'plain']]
  },
  { join: () => (props.isOnline ? 'join' : 'checkIn') }
)

defineExpose<SeeMeetingCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  join: () => run('join'),
  cancel: () => run('cancel'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-meeting-card', $title: title);

@include see-card-statuses(
  '.see-meeting-card',
  primary,
  (
    ongoing: success,
    ended canceled: muted
  )
);

@include see-card-number('.see-meeting-card');

@include see-card-time('.see-meeting-card', 20rpx);

.see-meeting-card__meta-row {
  @include see-card-row;
  margin-top: 16rpx;
}

.see-meeting-card__label {
  @include see-card-label;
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
  @include see-card-text;
}

@include see-card-actions('.see-meeting-card', cancel);

@include see-card-button-states('.see-meeting-card');
</style>
