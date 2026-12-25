<template>
  <view class="see-check-in" :class="{ 'see-check-in--disabled': isDisabled }" role="region" :aria-label="resolvedAria">
    <view class="see-check-in__header">
      <view class="see-check-in__heading">
        <text class="see-check-in__title">{{ resolvedTitle }}</text>
        <text class="see-check-in__streak">{{ streakText }}</text>
      </view>
      <view
        class="see-check-in__button"
        :class="{
          'see-check-in__button--checked': isCheckedToday,
          'see-check-in__button--disabled': isDisabled
        }"
        role="button"
        :aria-label="buttonLabel"
        :aria-disabled="isDisabled || isCheckedToday ? 'true' : undefined"
        @tap.stop="handleCheckIn"
      >
        <text class="see-check-in__button-text">{{ buttonLabel }}</text>
      </view>
    </view>

    <view v-if="normalizedDays.length" class="see-check-in__days">
      <view
        v-for="(day, index) in normalizedDays"
        :key="index"
        class="see-check-in__day"
        :class="{
          'see-check-in__day--checked': day.isChecked,
          'see-check-in__day--today': day.isToday
        }"
        @tap.stop="handleDayClick(index)"
      >
        <view class="see-check-in__dot">
          <text class="see-check-in__dot-text">{{ day.isChecked ? '✓' : day.reward || '' }}</text>
        </view>
        <text class="see-check-in__label">{{ day.label }}</text>
      </view>
    </view>

    <text v-if="tip" class="see-check-in__tip">{{ tip }}</text>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeCheckIn 签到
 * @description 每日签到卡片：展示连续签到天数、每日签到状态与奖励，支持签到按钮与已签到状态。
 * @tutorial https://www.seeuui.cn/components/check-in/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { CheckInDay, SeeCheckInEmits, SeeCheckInExpose, SeeCheckInProps } from './type'

defineOptions({ name: 'SeeCheckIn' })

const props = withDefaults(defineProps<SeeCheckInProps>(), {
  title: '',
  streak: 0,
  days: () => [],
  isCheckedToday: false,
  buttonText: '',
  checkedText: '',
  tip: '',
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeCheckInEmits>()
const { t } = useI18n()

const toCount = (value: unknown) => {
  const n = Math.floor(Number(value))
  return Number.isFinite(n) && n > 0 ? n : 0
}

const resolvedStreak = computed(() => toCount(props.streak))
const resolvedTitle = computed(() => props.title || t('checkIn.title'))
const streakText = computed(() => t('checkIn.streak', { n: resolvedStreak.value }))

const buttonLabel = computed(() => {
  if (props.isCheckedToday) return props.checkedText || t('checkIn.checked')
  return props.buttonText || t('checkIn.action')
})

const normalizedDays = computed(() =>
  (Array.isArray(props.days) ? props.days : []).map((day: CheckInDay, index: number) => ({
    label: day?.label || t('checkIn.day', { n: index + 1 }),
    isChecked: !!day?.isChecked,
    isToday: !!day?.isToday,
    reward: day?.reward || ''
  }))
)

const checkedCount = computed(() => normalizedDays.value.filter((day) => day.isChecked).length)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [resolvedTitle.value, streakText.value, buttonLabel.value].filter(Boolean).join(' ')
})

const handleCheckIn = () => {
  if (props.isDisabled || props.isCheckedToday) return
  emit('onCheckIn')
}

const handleDayClick = (index: number) => {
  if (props.isDisabled) return
  emit('onDayClick', index)
}

defineExpose<SeeCheckInExpose>({
  get streak() {
    return resolvedStreak.value
  },
  get checkedCount() {
    return checkedCount.value
  },
  get buttonLabel() {
    return buttonLabel.value
  }
})
</script>

<style lang="scss" scoped>
.see-check-in {
  padding: 28rpx;
  border-radius: 20rpx;
  box-sizing: border-box;
  background: var(--see-bg-color, #fff);
}

.see-check-in--disabled {
  opacity: 0.55;
}

.see-check-in__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-check-in__heading {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}

.see-check-in__title {
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #303133);
}

.see-check-in__streak {
  font-size: 24rpx;
  color: var(--see-tips-color, #909399);
}

.see-check-in__button {
  flex-shrink: 0;
  padding: 10rpx 30rpx;
  border-radius: 999rpx;
  background: var(--see-primary, #3c7cff);
}

.see-check-in__button-text {
  font-size: 26rpx;
  color: #fff;
}

.see-check-in__button--checked {
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-check-in__button--checked .see-check-in__button-text {
  color: var(--see-tips-color, #909399);
}

.see-check-in__days {
  display: flex;
  justify-content: space-between;
  gap: 8rpx;
  margin-top: 28rpx;
}

.see-check-in__day {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  min-width: 0;
}

.see-check-in__dot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-check-in__dot-text {
  font-size: 22rpx;
  color: var(--see-tips-color, #909399);
}

.see-check-in__day--checked .see-check-in__dot {
  background: var(--see-primary, #3c7cff);
}

.see-check-in__day--checked .see-check-in__dot-text {
  color: #fff;
}

.see-check-in__day--today .see-check-in__dot {
  box-shadow: 0 0 0 4rpx rgba(60, 124, 255, 0.25);
}

.see-check-in__label {
  font-size: 22rpx;
  color: var(--see-content-color, #606266);
}

.see-check-in__day--today .see-check-in__label {
  color: var(--see-primary, #3c7cff);
  font-weight: 600;
}

.see-check-in__tip {
  display: block;
  margin-top: 20rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #909399);
}
</style>
