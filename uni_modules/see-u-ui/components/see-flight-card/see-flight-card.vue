<template>
  <view
    class="see-flight-card"
    :class="['see-flight-card--' + resolvedStatus, { 'see-flight-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-flight-card__header">
      <view class="see-flight-card__flight">
        <text v-if="airline" class="see-flight-card__airline">{{ airline }}</text>
        <text class="see-flight-card__flight-no">{{ flightNo }}</text>
      </view>
      <text class="see-flight-card__status">{{ statusText }}</text>
    </view>
    <view v-if="dateText" class="see-flight-card__date">
      <text class="see-flight-card__date-text">{{ dateText }}</text>
    </view>
    <view class="see-flight-card__route">
      <view class="see-flight-card__port see-flight-card__port--from">
        <text class="see-flight-card__time">{{ departTime }}</text>
        <text class="see-flight-card__code">{{ fromCode }}</text>
        <text v-if="fromCity" class="see-flight-card__city">{{ fromCity }}</text>
      </view>
      <view class="see-flight-card__middle">
        <text v-if="durationText" class="see-flight-card__duration">{{ durationText }}</text>
        <view class="see-flight-card__line">
          <view class="see-flight-card__dot" />
          <view class="see-flight-card__track" />
          <view class="see-flight-card__dot" />
        </view>
        <text class="see-flight-card__stops">{{ stopsText }}</text>
      </view>
      <view class="see-flight-card__port see-flight-card__port--to">
        <view class="see-flight-card__arrive">
          <text class="see-flight-card__time">{{ arriveTime }}</text>
          <text v-if="dayOffsetValue > 0" class="see-flight-card__day-offset">+{{ dayOffsetValue }}</text>
        </view>
        <text class="see-flight-card__code">{{ toCode }}</text>
        <text v-if="toCity" class="see-flight-card__city">{{ toCity }}</text>
      </view>
    </view>
    <view v-if="cabin || gate || seat" class="see-flight-card__meta">
      <view v-if="cabin" class="see-flight-card__meta-item">
        <text class="see-flight-card__label">{{ t('flightCard.cabin') }}</text>
        <text class="see-flight-card__value">{{ cabin }}</text>
      </view>
      <view v-if="gate" class="see-flight-card__meta-item">
        <text class="see-flight-card__label">{{ t('flightCard.gate') }}</text>
        <text class="see-flight-card__value">{{ gate }}</text>
      </view>
      <view v-if="seat" class="see-flight-card__meta-item">
        <text class="see-flight-card__label">{{ t('flightCard.seat') }}</text>
        <text class="see-flight-card__value">{{ seat }}</text>
      </view>
    </view>
    <view v-if="isShowButton" class="see-flight-card__footer">
      <view
        class="see-flight-card__button"
        :class="{ 'see-flight-card__button--disabled': !canAct }"
        role="button"
        :aria-disabled="!canAct"
        :aria-label="resolvedButton"
        @tap.stop="handleAction"
      >
        <text class="see-flight-card__button-text">{{ resolvedButton }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeFlightCard 航班卡片
 * @description 航班卡片：展示航司、航班号、出发/到达机场与时间、飞行时长、经停、跨天标记、舱位、登机口与座位，支持计划/登机中/已起飞/已到达/延误/已取消状态与操作按钮。
 * @tutorial https://www.seeuui.cn/components/flight-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { FlightCardStatus, SeeFlightCardEmits, SeeFlightCardExpose, SeeFlightCardProps } from './type'

defineOptions({ name: 'SeeFlightCard' })

const props = withDefaults(defineProps<SeeFlightCardProps>(), {
  airline: '',
  flightNo: '',
  dateText: '',
  fromCode: '',
  fromCity: '',
  toCode: '',
  toCity: '',
  departTime: '',
  arriveTime: '',
  durationText: '',
  stops: 0,
  dayOffset: 0,
  cabin: '',
  gate: '',
  seat: '',
  status: 'scheduled',
  buttonText: '',
  isShowButton: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeFlightCardEmits>()
const { t } = useI18n()

const STATUSES: FlightCardStatus[] = ['scheduled', 'boarding', 'departed', 'arrived', 'delayed', 'cancelled']

const resolvedStatus = computed<FlightCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'scheduled'))

const toCount = (value: unknown) => {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.floor(n))
}

const stopsValue = computed(() => toCount(props.stops))
const dayOffsetValue = computed(() => toCount(props.dayOffset))

const stopsText = computed(() =>
  stopsValue.value === 0 ? t('flightCard.direct') : t('flightCard.stops').replace('{count}', String(stopsValue.value))
)

const statusText = computed(() => {
  const map: Record<FlightCardStatus, string> = {
    scheduled: 'flightCard.statusScheduled',
    boarding: 'flightCard.statusBoarding',
    departed: 'flightCard.statusDeparted',
    arrived: 'flightCard.statusArrived',
    delayed: 'flightCard.statusDelayed',
    cancelled: 'flightCard.statusCancelled'
  }
  return t(map[resolvedStatus.value])
})

const resolvedButton = computed(() => {
  if (props.buttonText) return props.buttonText
  if (resolvedStatus.value === 'cancelled') return t('flightCard.cancelled')
  if (resolvedStatus.value === 'boarding') return t('flightCard.boardingPass')
  return t('flightCard.detail')
})

const canAct = computed(() => !props.isDisabled && resolvedStatus.value !== 'cancelled')

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('flightCard.title'), props.flightNo, props.fromCode, props.toCode, props.departTime, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleAction = () => {
  if (!canAct.value) return
  emit('onAction', resolvedStatus.value)
}

defineExpose<SeeFlightCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get stops() {
    return stopsValue.value
  },
  get dayOffset() {
    return dayOffsetValue.value
  }
})
</script>

<style lang="scss" scoped>
.see-flight-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-flight-card--disabled {
  opacity: 0.55;
}

.see-flight-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-flight-card__flight {
  display: flex;
  overflow: hidden;
  flex: 1;
  align-items: center;
  gap: 12rpx;
}

.see-flight-card__airline {
  overflow: hidden;
  font-size: 26rpx;
  color: #4e5969;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-flight-card__flight-no {
  flex-shrink: 0;
  font-size: 28rpx;
  font-weight: 600;
  color: #1d2129;
}

.see-flight-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #165dff;
  background: #e8f3ff;
}

.see-flight-card--boarding .see-flight-card__status {
  color: #00b42a;
  background: #e8ffea;
}

.see-flight-card--delayed .see-flight-card__status {
  color: #ff7d00;
  background: #fff7e8;
}

.see-flight-card--cancelled .see-flight-card__status,
.see-flight-card--arrived .see-flight-card__status {
  color: #86909c;
  background: #f2f3f5;
}

.see-flight-card__date {
  margin-top: 8rpx;
}

.see-flight-card__date-text {
  font-size: 22rpx;
  color: #86909c;
}

.see-flight-card__route {
  display: flex;
  align-items: center;
  margin-top: 20rpx;
}

.see-flight-card__port {
  display: flex;
  flex: 1;
  flex-direction: column;
}

.see-flight-card__port--to {
  align-items: flex-end;
}

.see-flight-card__arrive {
  display: flex;
  align-items: flex-start;
}

.see-flight-card__time {
  font-size: 44rpx;
  font-weight: 700;
  color: #1d2129;
}

.see-flight-card--cancelled .see-flight-card__time {
  color: #86909c;
  text-decoration: line-through;
}

.see-flight-card__day-offset {
  margin-left: 4rpx;
  font-size: 20rpx;
  color: #f53f3f;
}

.see-flight-card__code {
  margin-top: 4rpx;
  font-size: 26rpx;
  font-weight: 600;
  color: #4e5969;
}

.see-flight-card__city {
  font-size: 22rpx;
  color: #86909c;
}

.see-flight-card__middle {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 200rpx;
  padding: 0 12rpx;
}

.see-flight-card__duration,
.see-flight-card__stops {
  font-size: 22rpx;
  color: #86909c;
}

.see-flight-card__line {
  display: flex;
  align-items: center;
  width: 100%;
  margin: 6rpx 0;
}

.see-flight-card__dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background: #c9cdd4;
}

.see-flight-card__track {
  flex: 1;
  height: 2rpx;
  background: #c9cdd4;
}

.see-flight-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx 32rpx;
  margin-top: 20rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #f2f3f5;
}

.see-flight-card__meta-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.see-flight-card__label {
  font-size: 24rpx;
  color: #86909c;
}

.see-flight-card__value {
  font-size: 24rpx;
  font-weight: 600;
  color: #1d2129;
}

.see-flight-card__footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}

.see-flight-card__button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 140rpx;
  padding: 10rpx 28rpx;
  border: 1rpx solid #165dff;
  border-radius: 999rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-flight-card__button-text {
  font-size: 26rpx;
  color: #165dff;
}

.see-flight-card--boarding .see-flight-card__button {
  background: #165dff;
}

.see-flight-card--boarding .see-flight-card__button-text {
  color: #fff;
}

.see-flight-card__button--disabled {
  border-color: #e5e6eb;
  background: #f2f3f5;
}

.see-flight-card__button--disabled .see-flight-card__button-text {
  color: #c9cdd4;
}
</style>
