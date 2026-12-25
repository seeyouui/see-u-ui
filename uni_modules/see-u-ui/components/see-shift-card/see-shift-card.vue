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
.see-shift-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-shift-card--disabled {
  opacity: 0.55;
}

.see-shift-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-shift-card__title {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-shift-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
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

.see-shift-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-shift-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-shift-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-shift-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

.see-shift-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 12rpx;
}

.see-shift-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-shift-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-shift-card__time {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 16rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}

.see-shift-card__time-col {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}

.see-shift-card__time-col--end {
  align-items: flex-end;
  text-align: right;
}

.see-shift-card__time-text {
  overflow: hidden;
  max-width: 100%;
  font-size: 30rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-shift-card__duration {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
  max-width: 40%;
}

.see-shift-card__duration-text {
  font-size: 22rpx;
  color: var(--see-primary, #165dff);
}

.see-shift-card__duration-line {
  width: 80rpx;
  height: 2rpx;
  background: var(--see-border-three-color, #c9cdd4);
}

.see-shift-card__note {
  display: -webkit-box;
  overflow: hidden;
  margin-top: 16rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  color: var(--see-content-color, #4e5969);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.see-shift-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-shift-card__button {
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

.see-shift-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-shift-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-shift-card__button-text--primary {
  color: #fff;
}

.see-shift-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-shift-card__button--disabled .see-shift-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
