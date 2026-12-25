<template>
  <view
    class="see-booking-card"
    :class="['see-booking-card--' + resolvedStatus, { 'see-booking-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-booking-card__header">
      <view class="see-booking-card__heading">
        <text class="see-booking-card__title">{{ title }}</text>
        <text v-if="subtitle" class="see-booking-card__subtitle">{{ subtitle }}</text>
      </view>
      <text class="see-booking-card__status">{{ statusText }}</text>
    </view>

    <view class="see-booking-card__body">
      <view v-if="dateText || timeText" class="see-booking-card__row">
        <text class="see-booking-card__label">{{ t('bookingCard.time') }}</text>
        <text class="see-booking-card__value see-booking-card__value--strong">{{ [dateText, timeText].filter(Boolean).join(' ') }}</text>
      </view>
      <view v-if="location" class="see-booking-card__row">
        <text class="see-booking-card__label">{{ t('bookingCard.location') }}</text>
        <text class="see-booking-card__value">{{ location }}</text>
      </view>
      <view v-if="contact" class="see-booking-card__row">
        <text class="see-booking-card__label">{{ t('bookingCard.contact') }}</text>
        <text class="see-booking-card__value">{{ contact }}</text>
      </view>
      <view v-if="peopleText" class="see-booking-card__row">
        <text class="see-booking-card__label">{{ t('bookingCard.people') }}</text>
        <text class="see-booking-card__value">{{ peopleText }}</text>
      </view>
      <view v-if="bookingNo" class="see-booking-card__row">
        <text class="see-booking-card__label">{{ t('bookingCard.bookingNo') }}</text>
        <text class="see-booking-card__value see-booking-card__value--muted">{{ bookingNo }}</text>
      </view>
    </view>

    <view v-if="showActions" class="see-booking-card__footer">
      <view
        v-if="canCancel"
        class="see-booking-card__button see-booking-card__button--plain"
        role="button"
        :aria-label="resolvedCancel"
        @tap.stop="handleCancel"
      >
        <text class="see-booking-card__button-text see-booking-card__button-text--plain">{{ resolvedCancel }}</text>
      </view>
      <view v-if="isShowDetail" class="see-booking-card__button" role="button" :aria-label="resolvedDetail" @tap.stop="handleDetail">
        <text class="see-booking-card__button-text">{{ resolvedDetail }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeBookingCard 预约卡片
 * @description 预约卡片：展示预约项目、副标题、日期、时段、地点、联系人、人数、预约编号与状态，支持待确认/已确认/已完成/已取消状态，以及取消预约与查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/booking-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { BookingCardStatus, SeeBookingCardEmits, SeeBookingCardExpose, SeeBookingCardProps } from './type'

defineOptions({ name: 'SeeBookingCard' })

const props = withDefaults(defineProps<SeeBookingCardProps>(), {
  title: '',
  subtitle: '',
  dateText: '',
  timeText: '',
  location: '',
  contact: '',
  people: 0,
  bookingNo: '',
  status: 'pending',
  statusText: '',
  cancelText: '',
  detailText: '',
  isShowCancel: true,
  isShowDetail: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeBookingCardEmits>()
const { t } = useI18n()

const STATUSES: BookingCardStatus[] = ['pending', 'confirmed', 'completed', 'cancelled']

const resolvedStatus = computed<BookingCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'pending'))

const statusText = computed(() => {
  if (props.statusText) return props.statusText
  const map: Record<BookingCardStatus, string> = {
    pending: 'bookingCard.pending',
    confirmed: 'bookingCard.confirmed',
    completed: 'bookingCard.completed',
    cancelled: 'bookingCard.cancelled'
  }
  return t(map[resolvedStatus.value])
})

const peopleText = computed(() => {
  const n = Number(props.people)
  if (!Number.isFinite(n)) return ''
  const count = Math.floor(n)
  if (count <= 0) return ''
  return t('bookingCard.peopleCount').replace('{count}', String(count))
})

const canCancel = computed(
  () => props.isShowCancel && !props.isDisabled && (resolvedStatus.value === 'pending' || resolvedStatus.value === 'confirmed')
)

const showActions = computed(() => !props.isDisabled && (canCancel.value || props.isShowDetail))

const resolvedCancel = computed(() => props.cancelText || t('bookingCard.cancel'))
const resolvedDetail = computed(() => props.detailText || t('bookingCard.detail'))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [props.title, statusText.value, props.dateText, props.timeText].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleCancel = () => {
  if (!canCancel.value) return
  emit('onCancel')
}

const handleDetail = () => {
  if (props.isDisabled || !props.isShowDetail) return
  emit('onDetail')
}

defineExpose<SeeBookingCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get statusText() {
    return statusText.value
  },
  get canCancel() {
    return canCancel.value
  }
})
</script>

<style lang="scss" scoped>
.see-booking-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-booking-card--disabled {
  opacity: 0.55;
}

.see-booking-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  padding-bottom: 18rpx;
  border-bottom: 1rpx solid #f2f3f5;
}

.see-booking-card__heading {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.see-booking-card__title {
  overflow: hidden;
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-booking-card__subtitle {
  margin-top: 6rpx;
  font-size: 24rpx;
  color: #909399;
}

.see-booking-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #ff7d00;
  background: #fff7e8;
}

.see-booking-card--confirmed .see-booking-card__status {
  color: #165dff;
  background: #e8f3ff;
}

.see-booking-card--completed .see-booking-card__status {
  color: #00b42a;
  background: #e8ffea;
}

.see-booking-card--cancelled .see-booking-card__status {
  color: #909399;
  background: #f2f3f5;
}

.see-booking-card--cancelled .see-booking-card__title {
  color: #909399;
}

.see-booking-card__body {
  padding-top: 8rpx;
}

.see-booking-card__row {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
  margin-top: 12rpx;
}

.see-booking-card__label {
  flex-shrink: 0;
  width: 130rpx;
  font-size: 26rpx;
  color: #909399;
}

.see-booking-card__value {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  color: #303133;
  word-break: break-all;
}

.see-booking-card__value--strong {
  font-weight: 600;
}

.see-booking-card__value--muted {
  color: #909399;
}

.see-booking-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 22rpx;
}

.see-booking-card__button {
  padding: 10rpx 28rpx;
  border: 1rpx solid #165dff;
  border-radius: 999rpx;
  background: #165dff;
}

.see-booking-card__button--plain {
  border-color: #dcdfe6;
  background: #fff;
}

.see-booking-card__button-text {
  font-size: 26rpx;
  color: #fff;
}

.see-booking-card__button-text--plain {
  color: #606266;
}
</style>
