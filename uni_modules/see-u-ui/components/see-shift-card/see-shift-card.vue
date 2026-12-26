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
    <view v-if="showActions" class="see-shift-card__footer">
      <template v-if="isUpcoming">
        <view
          class="see-shift-card__button see-shift-card__button--request-change"
          :class="{ 'see-shift-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedRequestChange"
          @tap.stop="handleRequestChange"
        >
          <text class="see-shift-card__button-text">{{ resolvedRequestChange }}</text>
        </view>
        <view
          class="see-shift-card__button see-shift-card__button--primary"
          :class="{ 'see-shift-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedSwap"
          @tap.stop="handleSwap"
        >
          <text class="see-shift-card__button-text see-shift-card__button-text--primary">{{ resolvedSwap }}</text>
        </view>
      </template>
      <template v-else-if="isOnDuty">
        <view
          class="see-shift-card__button see-shift-card__button--handoff"
          :class="{ 'see-shift-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedHandoff"
          @tap.stop="handleHandoff"
        >
          <text class="see-shift-card__button-text">{{ resolvedHandoff }}</text>
        </view>
        <view
          class="see-shift-card__button see-shift-card__button--primary"
          :class="{ 'see-shift-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedCheckIn"
          @tap.stop="handleCheckIn"
        >
          <text class="see-shift-card__button-text see-shift-card__button-text--primary">{{ resolvedCheckIn }}</text>
        </view>
      </template>
      <view
        v-else
        class="see-shift-card__button"
        :class="{ 'see-shift-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-shift-card__button-text">{{ resolvedDetail }}</text>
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
import { useI18n } from '../../locale'
import type { ShiftCardStatus, SeeShiftCardEmits, SeeShiftCardExpose, SeeShiftCardProps } from './type'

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
const { t } = useI18n()

const STATUSES: ShiftCardStatus[] = ['upcoming', 'onDuty', 'completed', 'swapped', 'off']

const resolvedStatus = computed<ShiftCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'upcoming'))

const isUpcoming = computed(() => resolvedStatus.value === 'upcoming')

const isOnDuty = computed(() => resolvedStatus.value === 'onDuty')

const isFinished = computed(() => !isUpcoming.value && !isOnDuty.value)

const showActions = computed(() => props.isShowActions)

const dateText = computed(() => [props.date, props.weekday].filter(Boolean).join(' '))

const statusText = computed(() => {
  const map: Record<ShiftCardStatus, string> = {
    upcoming: 'shiftCard.statusUpcoming',
    onDuty: 'shiftCard.statusOnDuty',
    completed: 'shiftCard.statusCompleted',
    swapped: 'shiftCard.statusSwapped',
    off: 'shiftCard.statusOff'
  }
  return t(map[resolvedStatus.value])
})

const resolvedSwap = computed(() => props.swapText || t('shiftCard.swap'))

const resolvedRequestChange = computed(() => props.requestChangeText || t('shiftCard.requestChange'))

const resolvedCheckIn = computed(() => props.checkInText || t('shiftCard.checkIn'))

const resolvedHandoff = computed(() => props.handoffText || t('shiftCard.handoff'))

const resolvedDetail = computed(() => props.detailText || t('shiftCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('shiftCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.shiftCode && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('shiftCard.title'), props.title, props.shiftCode, dateText.value, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleSwap = () => {
  if (props.isDisabled || !isUpcoming.value) return
  emit('onSwap', resolvedStatus.value)
}

const handleRequestChange = () => {
  if (props.isDisabled || !isUpcoming.value) return
  emit('onRequestChange', resolvedStatus.value)
}

const handleCheckIn = () => {
  if (props.isDisabled || !isOnDuty.value) return
  emit('onCheckIn', resolvedStatus.value)
}

const handleHandoff = () => {
  if (props.isDisabled || !isOnDuty.value) return
  emit('onHandoff', resolvedStatus.value)
}

const handleDetail = () => {
  if (props.isDisabled || !isFinished.value) return
  emit('onDetail', resolvedStatus.value)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const code = String(props.shiftCode)
  uni.setClipboardData({
    data: code,
    success: () => emit('onCopy', code)
  })
}

defineExpose<SeeShiftCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  swap: handleSwap,
  requestChange: handleRequestChange,
  checkIn: handleCheckIn,
  handoff: handleHandoff,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-shift-card');

.see-shift-card__title {
  @include see-card-title;
}

.see-shift-card__status {
  @include see-card-status;
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-shift-card--onDuty .see-shift-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-shift-card--swapped .see-shift-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-shift-card--completed .see-shift-card__status,
.see-shift-card--off .see-shift-card__status {
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

@include see-card-number('.see-shift-card');

.see-shift-card__meta-row {
  @include see-card-row;
  margin-top: 12rpx;
}

.see-shift-card__label {
  @include see-card-label;
}

.see-shift-card__meta-text {
  @include see-card-text;
}

.see-shift-card__time {
  @include see-card-time-panel;
}

@include see-card-time-columns('.see-shift-card');

.see-shift-card__time-text {
  overflow: hidden;
  max-width: 100%;
  font-size: 30rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

@include see-card-duration('.see-shift-card');

.see-shift-card__note {
  @include see-card-description;
}

@include see-card-actions('.see-shift-card');

@include see-card-button-states('.see-shift-card');
</style>
