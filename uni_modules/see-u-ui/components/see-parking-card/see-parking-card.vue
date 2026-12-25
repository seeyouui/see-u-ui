<template>
  <view
    class="see-parking-card"
    :class="['see-parking-card--' + resolvedStatus, { 'see-parking-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-parking-card__header">
      <view class="see-parking-card__plate-wrap">
        <text class="see-parking-card__plate">{{ plate }}</text>
        <text v-if="lotName" class="see-parking-card__lot">{{ lotName }}</text>
      </view>
      <text class="see-parking-card__status">{{ statusText }}</text>
    </view>
    <view class="see-parking-card__rows">
      <view v-if="entryTime" class="see-parking-card__row">
        <text class="see-parking-card__label">{{ t('parkingCard.entry') }}</text>
        <text class="see-parking-card__value">{{ entryTime }}</text>
      </view>
      <view class="see-parking-card__row">
        <text class="see-parking-card__label">{{ t('parkingCard.duration') }}</text>
        <text class="see-parking-card__value see-parking-card__duration">{{ durationText }}</text>
      </view>
      <view class="see-parking-card__row">
        <text class="see-parking-card__label">{{ t('parkingCard.fee') }}</text>
        <text class="see-parking-card__value see-parking-card__fee">{{ currency }}{{ feeText }}</text>
      </view>
    </view>
    <view v-if="isShowButton" class="see-parking-card__footer">
      <view
        class="see-parking-card__button"
        :class="{ 'see-parking-card__button--disabled': !canAct }"
        role="button"
        :aria-disabled="!canAct"
        :aria-label="resolvedButton"
        @tap.stop="handleAction"
      >
        <text class="see-parking-card__button-text">{{ resolvedButton }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeParkingCard 停车卡片
 * @description 停车卡片：展示车牌号、停车场名称、入场时间、停车时长与费用，支持停车中/待缴费/已缴费/已离场状态与操作按钮。
 * @tutorial https://www.seeuui.cn/components/parking-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { ParkingCardStatus, SeeParkingCardEmits, SeeParkingCardExpose, SeeParkingCardProps } from './type'

defineOptions({ name: 'SeeParkingCard' })

const props = withDefaults(defineProps<SeeParkingCardProps>(), {
  plate: '',
  lotName: '',
  entryTime: '',
  duration: 0,
  fee: 0,
  decimals: 2,
  currency: '¥',
  status: 'parking',
  buttonText: '',
  isShowButton: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeParkingCardEmits>()
const { t } = useI18n()

const STATUSES: ParkingCardStatus[] = ['parking', 'unpaid', 'paid', 'finished']

const resolvedStatus = computed<ParkingCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'parking'))

const durationMinutes = computed(() => {
  const n = Number(props.duration)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.floor(n))
})

const durationText = computed(() => {
  const total = durationMinutes.value
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  const hourUnit = t('parkingCard.hour')
  const minuteUnit = t('parkingCard.minute')
  if (hours <= 0) return minutes + ' ' + minuteUnit
  if (minutes <= 0) return hours + ' ' + hourUnit
  return hours + ' ' + hourUnit + ' ' + minutes + ' ' + minuteUnit
})

const resolvedDecimals = computed(() => {
  const n = Number(props.decimals)
  if (!Number.isFinite(n)) return 2
  return Math.min(4, Math.max(0, Math.floor(n)))
})

const feeText = computed(() => {
  const n = Number(props.fee)
  const value = Number.isFinite(n) ? Math.max(0, n) : 0
  return value.toFixed(resolvedDecimals.value)
})

const statusText = computed(() => {
  const map: Record<ParkingCardStatus, string> = {
    parking: 'parkingCard.statusParking',
    unpaid: 'parkingCard.statusUnpaid',
    paid: 'parkingCard.statusPaid',
    finished: 'parkingCard.statusFinished'
  }
  return t(map[resolvedStatus.value])
})

const resolvedButton = computed(() => {
  if (props.buttonText) return props.buttonText
  const map: Record<ParkingCardStatus, string> = {
    parking: 'parkingCard.parking',
    unpaid: 'parkingCard.unpaid',
    paid: 'parkingCard.paid',
    finished: 'parkingCard.finished'
  }
  return t(map[resolvedStatus.value])
})

const canAct = computed(() => !props.isDisabled && (resolvedStatus.value === 'parking' || resolvedStatus.value === 'unpaid'))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('parkingCard.title'), props.plate, props.lotName, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleAction = () => {
  if (!canAct.value) return
  emit('onAction', resolvedStatus.value)
}

defineExpose<SeeParkingCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get duration() {
    return durationMinutes.value
  },
  get fee() {
    return feeText.value
  }
})
</script>

<style lang="scss" scoped>
.see-parking-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-parking-card--disabled {
  opacity: 0.55;
}

.see-parking-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
}

.see-parking-card__plate-wrap {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.see-parking-card__plate {
  overflow: hidden;
  font-size: 34rpx;
  font-weight: 600;
  color: #1d2129;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-parking-card__lot {
  margin-top: 6rpx;
  overflow: hidden;
  font-size: 24rpx;
  color: #86909c;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-parking-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #165dff;
  background: #e8f3ff;
}

.see-parking-card--unpaid .see-parking-card__status {
  color: #ff7d00;
  background: #fff7e8;
}

.see-parking-card--paid .see-parking-card__status {
  color: #00b42a;
  background: #e8ffea;
}

.see-parking-card--finished .see-parking-card__status {
  color: #86909c;
  background: #f2f3f5;
}

.see-parking-card__rows {
  margin-top: 18rpx;
  padding-top: 8rpx;
  border-top: 1rpx solid #f2f3f5;
}

.see-parking-card__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 10rpx;
}

.see-parking-card__label {
  flex-shrink: 0;
  font-size: 26rpx;
  color: #86909c;
}

.see-parking-card__value {
  overflow: hidden;
  font-size: 26rpx;
  color: #4e5969;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-parking-card__fee {
  font-size: 32rpx;
  font-weight: 600;
  color: #f53f3f;
}

.see-parking-card__footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}

.see-parking-card__button {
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

.see-parking-card__button-text {
  font-size: 26rpx;
  color: #165dff;
}

.see-parking-card--unpaid .see-parking-card__button {
  border-color: #ff7d00;
  background: #ff7d00;
}

.see-parking-card--unpaid .see-parking-card__button-text {
  color: #fff;
}

.see-parking-card__button--disabled {
  border-color: #e5e6eb;
  background: #f2f3f5;
}

.see-parking-card__button--disabled .see-parking-card__button-text {
  color: #c9cdd4;
}
</style>
