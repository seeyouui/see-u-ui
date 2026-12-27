<template>
  <view
    class="see-shift-card"
    :class="['see-shift-card--' + resolvedStatus, { 'see-shift-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-shift-card__header">
      <text class="see-shift-card__title">{{ title }}</text>
      <text class="see-shift-card__status">{{ statusText }}</text>
    </view>
    <view v-if="shiftCode" class="see-shift-card__no-row">
      <text class="see-shift-card__no">{{ t('shiftCard.shiftCode') }} {{ shiftCode }}</text>
      <view v-if="canCopy" class="see-shift-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-shift-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="date || weekday" class="see-shift-card__meta-row see-shift-card__date">
      <text class="see-shift-card__label">{{ t('shiftCard.date') }}</text>
      <text class="see-shift-card__meta-text">{{ dateText }}</text>
    </view>
    <view v-if="startTime || endTime || duration" class="see-shift-card__time">
      <view class="see-shift-card__time-col">
        <text class="see-shift-card__label">{{ t('shiftCard.startTime') }}</text>
        <text class="see-shift-card__time-text">{{ startTime || '-' }}</text>
      </view>
      <view class="see-shift-card__duration">
        <text class="see-shift-card__duration-text">{{ duration }}</text>
        <view class="see-shift-card__duration-line" />
      </view>
      <view class="see-shift-card__time-col see-shift-card__time-col--end">
        <text class="see-shift-card__label">{{ t('shiftCard.endTime') }}</text>
        <text class="see-shift-card__time-text">{{ endTime || '-' }}</text>
      </view>
    </view>
    <view v-if="location" class="see-shift-card__meta-row see-shift-card__location">
      <text class="see-shift-card__label">{{ t('shiftCard.location') }}</text>
      <text class="see-shift-card__meta-text">{{ location }}</text>
    </view>
    <view v-if="assignee" class="see-shift-card__meta-row see-shift-card__assignee">
      <text class="see-shift-card__label">{{ t('shiftCard.assignee') }}</text>
      <text class="see-shift-card__meta-text">{{ assignee }}</text>
    </view>
    <text v-if="note" class="see-shift-card__note">{{ t('shiftCard.note') }}：{{ note }}</text>
    <view v-if="isShowActions" class="see-shift-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-shift-card__button"
        :class="[button.buttonClass, { 'see-shift-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-shift-card__button-text" :class="button.textClass">{{ button.label }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeShiftCard 排班卡片
 * @description 排班卡片：展示班次名称、班次编号（可复制）、日期与星期、开始/结束时间与时长、地点/岗位、值班人与交接备注，支持待上班/值班中/已完成/已换班/休息状态；待上班显示申请调整与换班按钮，值班中显示交接与签到按钮，已完成/已换班/休息显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/shift-card/
 */
import { computed } from 'vue'
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import type { SeeShiftCardEmits, SeeShiftCardExpose, SeeShiftCardProps } from './type'

defineOptions({ name: 'SeeShiftCard' })

const props = withDefaults(defineProps<SeeShiftCardProps>(), {
  title: '',
  shiftCode: '',
  date: '',
  weekday: '',
  startTime: '',
  endTime: '',
  duration: '',
  location: '',
  assignee: '',
  note: '',
  status: 'upcoming',
  swapText: '',
  requestChangeText: '',
  checkInText: '',
  handoffText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeShiftCardEmits>()
const card = useRecordCard(props, emit, 'shiftCard', ['upcoming', 'onDuty', 'completed', 'swapped', 'off'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'shiftCode', () => t('shiftCard.copy'))

const dateText = computed(() => [props.date, props.weekday].filter(Boolean).join(' '))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('shiftCard.title'), props.title, props.shiftCode, dateText.value, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    swap: (status) => emit('onSwap', status),
    requestChange: (status) => emit('onRequestChange', status),
    checkIn: (status) => emit('onCheckIn', status),
    handoff: (status) => emit('onHandoff', status),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status === 'upcoming')
      return [
        ['requestChange', 'button-only'],
        ['swap', 'primary']
      ]
    if (status === 'onDuty')
      return [
        ['handoff', 'button-only'],
        ['checkIn', 'primary']
      ]
    return [['detail', 'plain']]
  }
)

defineExpose<SeeShiftCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  swap: () => run('swap'),
  requestChange: () => run('requestChange'),
  checkIn: () => run('checkIn'),
  handoff: () => run('handoff'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-shift-card', $title: title);

@include see-card-statuses(
  '.see-shift-card',
  primary,
  (
    onDuty: success,
    swapped: warning,
    completed off: muted
  )
);

@include see-card-number('.see-shift-card');

@include see-card-meta-rows('.see-shift-card');

@include see-card-time('.see-shift-card', $size: 30rpx);

.see-shift-card__note {
  @include see-card-description;
}

@include see-card-actions('.see-shift-card');

@include see-card-button-states('.see-shift-card');
</style>
