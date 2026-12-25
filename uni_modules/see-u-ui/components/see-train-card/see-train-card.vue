<template>
  <view
    class="see-train-card"
    :class="['see-train-card--' + resolvedStatus, { 'see-train-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-train-card__header">
      <view class="see-train-card__train">
        <text class="see-train-card__train-no">{{ trainNo }}</text>
        <text v-if="trainType" class="see-train-card__train-type">{{ trainType }}</text>
      </view>
      <text class="see-train-card__status">{{ statusText }}</text>
    </view>
    <view v-if="dateText" class="see-train-card__date">
      <text class="see-train-card__date-text">{{ dateText }}</text>
    </view>
    <view class="see-train-card__route">
      <view class="see-train-card__port see-train-card__port--from">
        <text class="see-train-card__time">{{ departTime }}</text>
        <text class="see-train-card__station">{{ fromStation }}</text>
      </view>
      <view class="see-train-card__middle">
        <text v-if="durationText" class="see-train-card__duration">{{ durationText }}</text>
        <view class="see-train-card__line">
          <view class="see-train-card__dot" />
          <view class="see-train-card__track" />
          <view class="see-train-card__dot" />
        </view>
      </view>
      <view class="see-train-card__port see-train-card__port--to">
        <view class="see-train-card__arrive">
          <text class="see-train-card__time">{{ arriveTime }}</text>
          <text v-if="dayOffset" class="see-train-card__day-offset">{{ dayOffset }}</text>
        </view>
        <text class="see-train-card__station">{{ toStation }}</text>
      </view>
    </view>
    <view v-if="metaItems.length" class="see-train-card__meta">
      <view v-for="item in metaItems" :key="item.key" class="see-train-card__meta-item">
        <text class="see-train-card__label">{{ item.label }}</text>
        <text class="see-train-card__value">{{ item.value }}</text>
      </view>
    </view>
    <view class="see-train-card__bottom">
      <view class="see-train-card__price">
        <text class="see-train-card__price-label">{{ t('trainCard.price') }}</text>
        <text class="see-train-card__amount">{{ currency }}{{ priceText }}</text>
      </view>
      <view
        v-if="isShowButton"
        class="see-train-card__button"
        :class="{ 'see-train-card__button--disabled': !canAct }"
        role="button"
        :aria-disabled="!canAct"
        :aria-label="resolvedButton"
        @tap.stop="handleAction"
      >
        <text class="see-train-card__button-text">{{ resolvedButton }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeTrainCard 火车票卡片
 * @description 火车票卡片：展示车次号、车次类型、出发日期、出发/到达时间与车站、历时、跨天标记、检票口、车厢、座位、席别、乘车人与票价，支持待支付/已出票/已发车/已到达/已退票状态与操作按钮。
 * @tutorial https://www.seeuui.cn/components/train-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { TrainCardStatus, SeeTrainCardEmits, SeeTrainCardExpose, SeeTrainCardProps } from './type'

defineOptions({ name: 'SeeTrainCard' })

const props = withDefaults(defineProps<SeeTrainCardProps>(), {
  trainNo: '',
  trainType: '',
  dateText: '',
  departTime: '',
  arriveTime: '',
  fromStation: '',
  toStation: '',
  durationText: '',
  dayOffset: '',
  gate: '',
  carriage: '',
  seat: '',
  seatClass: '',
  passenger: '',
  price: 0,
  decimals: 2,
  currency: '¥',
  status: 'ticketed',
  buttonText: '',
  isShowButton: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeTrainCardEmits>()
const { t } = useI18n()

const STATUSES: TrainCardStatus[] = ['pending', 'ticketed', 'departed', 'arrived', 'refunded']

const resolvedStatus = computed<TrainCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'ticketed'))

const metaItems = computed(() => {
  const list = [
    { key: 'gate', label: t('trainCard.gate'), value: props.gate },
    { key: 'carriage', label: t('trainCard.carriage'), value: props.carriage },
    { key: 'seat', label: t('trainCard.seat'), value: props.seat },
    { key: 'seatClass', label: t('trainCard.seatClass'), value: props.seatClass },
    { key: 'passenger', label: t('trainCard.passenger'), value: props.passenger }
  ]
  return list.filter((item) => !!item.value)
})

const resolvedDecimals = computed(() => {
  const n = Number(props.decimals)
  if (!Number.isFinite(n)) return 2
  return Math.min(4, Math.max(0, Math.floor(n)))
})

const priceText = computed(() => {
  const n = Number(props.price)
  const value = Number.isFinite(n) ? Math.max(0, n) : 0
  return value.toFixed(resolvedDecimals.value)
})

const statusText = computed(() => {
  const map: Record<TrainCardStatus, string> = {
    pending: 'trainCard.statusPending',
    ticketed: 'trainCard.statusTicketed',
    departed: 'trainCard.statusDeparted',
    arrived: 'trainCard.statusArrived',
    refunded: 'trainCard.statusRefunded'
  }
  return t(map[resolvedStatus.value])
})

const resolvedButton = computed(() => {
  if (props.buttonText) return props.buttonText
  const map: Record<TrainCardStatus, string> = {
    pending: 'trainCard.pay',
    ticketed: 'trainCard.detail',
    departed: 'trainCard.trip',
    arrived: 'trainCard.rebook',
    refunded: 'trainCard.refunded'
  }
  return t(map[resolvedStatus.value])
})

const canAct = computed(() => !props.isDisabled && resolvedStatus.value !== 'refunded')

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('trainCard.title'), props.trainNo, props.fromStation, props.toStation, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleAction = () => {
  if (!canAct.value) return
  emit('onAction', resolvedStatus.value)
}

defineExpose<SeeTrainCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get price() {
    return priceText.value
  }
})
</script>

<style lang="scss" scoped>
.see-train-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-train-card--disabled {
  opacity: 0.55;
}

.see-train-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-train-card__train {
  display: flex;
  overflow: hidden;
  align-items: center;
  gap: 12rpx;
}

.see-train-card__train-no {
  overflow: hidden;
  font-size: 32rpx;
  font-weight: 600;
  color: #1d2129;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-train-card__train-type {
  flex-shrink: 0;
  padding: 2rpx 10rpx;
  border: 1rpx solid #c9cdd4;
  border-radius: 6rpx;
  font-size: 20rpx;
  color: #4e5969;
}

.see-train-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #00b42a;
  background: #e8ffea;
}

.see-train-card--pending .see-train-card__status {
  color: #ff7d00;
  background: #fff7e8;
}

.see-train-card--departed .see-train-card__status {
  color: #165dff;
  background: #e8f3ff;
}

.see-train-card--arrived .see-train-card__status,
.see-train-card--refunded .see-train-card__status {
  color: #86909c;
  background: #f2f3f5;
}

.see-train-card__date {
  margin-top: 8rpx;
}

.see-train-card__date-text {
  font-size: 24rpx;
  color: #86909c;
}

.see-train-card__route {
  display: flex;
  align-items: center;
  margin-top: 20rpx;
}

.see-train-card__port {
  display: flex;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
}

.see-train-card__port--to {
  align-items: flex-end;
}

.see-train-card__time {
  font-size: 44rpx;
  font-weight: 600;
  color: #1d2129;
}

.see-train-card--refunded .see-train-card__time {
  color: #86909c;
  text-decoration: line-through;
}

.see-train-card__arrive {
  display: flex;
  align-items: flex-start;
}

.see-train-card__day-offset {
  margin-left: 4rpx;
  font-size: 20rpx;
  color: #ff7d00;
}

.see-train-card__station {
  overflow: hidden;
  max-width: 100%;
  margin-top: 4rpx;
  font-size: 26rpx;
  color: #4e5969;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-train-card__middle {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 180rpx;
  padding: 0 12rpx;
  box-sizing: border-box;
}

.see-train-card__duration {
  font-size: 22rpx;
  color: #86909c;
}

.see-train-card__line {
  display: flex;
  align-items: center;
  width: 100%;
  margin-top: 8rpx;
}

.see-train-card__dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background: #c9cdd4;
}

.see-train-card__track {
  flex: 1;
  height: 2rpx;
  background: #c9cdd4;
}

.see-train-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx 28rpx;
  margin-top: 20rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: #f7f8fa;
}

.see-train-card__meta-item {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
}

.see-train-card__label {
  font-size: 22rpx;
  color: #86909c;
}

.see-train-card__value {
  font-size: 26rpx;
  font-weight: 600;
  color: #1d2129;
}

.see-train-card__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20rpx;
}

.see-train-card__price {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
}

.see-train-card__price-label {
  font-size: 24rpx;
  color: #86909c;
}

.see-train-card__amount {
  font-size: 36rpx;
  font-weight: 600;
  color: #f53f3f;
}

.see-train-card--refunded .see-train-card__amount {
  color: #86909c;
  text-decoration: line-through;
}

.see-train-card__button {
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

.see-train-card__button-text {
  font-size: 26rpx;
  color: #165dff;
}

.see-train-card--pending .see-train-card__button {
  background: #165dff;
}

.see-train-card--pending .see-train-card__button-text {
  color: #fff;
}

.see-train-card__button--disabled {
  border-color: #e5e6eb;
  background: #f2f3f5;
}

.see-train-card__button--disabled .see-train-card__button-text {
  color: #c9cdd4;
}
</style>
