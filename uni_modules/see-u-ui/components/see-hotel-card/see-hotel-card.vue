<template>
  <view
    class="see-hotel-card"
    :class="['see-hotel-card--' + resolvedStatus, { 'see-hotel-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-hotel-card__header">
      <image v-if="image" class="see-hotel-card__image" :src="image" mode="aspectFill" />
      <view class="see-hotel-card__info">
        <view class="see-hotel-card__title-row">
          <text class="see-hotel-card__name">{{ name }}</text>
          <text class="see-hotel-card__status">{{ statusText }}</text>
        </view>
        <view v-if="ratingValue > 0" class="see-hotel-card__rating">
          <text class="see-hotel-card__rating-text">{{ ratingText }}</text>
        </view>
        <text v-if="roomType" class="see-hotel-card__room">{{ roomType }}</text>
        <text v-if="address" class="see-hotel-card__address">{{ address }}</text>
      </view>
    </view>
    <view class="see-hotel-card__stay">
      <view class="see-hotel-card__date">
        <text class="see-hotel-card__label">{{ t('hotelCard.checkIn') }}</text>
        <text class="see-hotel-card__date-text">{{ checkIn }}</text>
      </view>
      <view class="see-hotel-card__nights">
        <text class="see-hotel-card__nights-text">{{ nightsText }}</text>
      </view>
      <view class="see-hotel-card__date see-hotel-card__date--out">
        <text class="see-hotel-card__label">{{ t('hotelCard.checkOut') }}</text>
        <text class="see-hotel-card__date-text">{{ checkOut }}</text>
      </view>
    </view>
    <view v-if="guestsValue > 0 || roomsValue > 0" class="see-hotel-card__guests">
      <text v-if="roomsValue > 0" class="see-hotel-card__guests-text">{{ roomsText }}</text>
      <text v-if="guestsValue > 0" class="see-hotel-card__guests-text">{{ guestsText }}</text>
    </view>
    <view class="see-hotel-card__bottom">
      <view class="see-hotel-card__price">
        <text class="see-hotel-card__price-label">{{ t('hotelCard.total') }}</text>
        <text class="see-hotel-card__amount">{{ currency }}{{ priceText }}</text>
      </view>
      <view
        v-if="isShowButton"
        class="see-hotel-card__button"
        :class="{ 'see-hotel-card__button--disabled': !canAct }"
        role="button"
        :aria-disabled="!canAct"
        :aria-label="resolvedButton"
        @tap.stop="handleAction"
      >
        <text class="see-hotel-card__button-text">{{ resolvedButton }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeHotelCard 酒店卡片
 * @description 酒店卡片：展示酒店图片、名称、评分、房型、地址、入住/离店日期、晚数、房间数、入住人数与总价，支持待支付/已确认/已入住/已完成/已取消状态与操作按钮。
 * @tutorial https://www.seeuui.cn/components/hotel-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { HotelCardStatus, SeeHotelCardEmits, SeeHotelCardExpose, SeeHotelCardProps } from './type'

defineOptions({ name: 'SeeHotelCard' })

const props = withDefaults(defineProps<SeeHotelCardProps>(), {
  name: '',
  image: '',
  rating: 0,
  roomType: '',
  address: '',
  checkIn: '',
  checkOut: '',
  nights: 1,
  rooms: 1,
  guests: 0,
  price: 0,
  decimals: 2,
  currency: '¥',
  status: 'confirmed',
  buttonText: '',
  isShowButton: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeHotelCardEmits>()
const { t } = useI18n()

const STATUSES: HotelCardStatus[] = ['pending', 'confirmed', 'checkedIn', 'completed', 'cancelled']

const resolvedStatus = computed<HotelCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'confirmed'))

const toCount = (value: unknown) => {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.floor(n))
}

const nightsValue = computed(() => toCount(props.nights))
const roomsValue = computed(() => toCount(props.rooms))
const guestsValue = computed(() => toCount(props.guests))

const ratingValue = computed(() => {
  const n = Number(props.rating)
  if (!Number.isFinite(n)) return 0
  return Math.min(5, Math.max(0, n))
})

const ratingText = computed(() => ratingValue.value.toFixed(1))

const nightsText = computed(() => t('hotelCard.nights').replace('{count}', String(nightsValue.value)))
const roomsText = computed(() => t('hotelCard.rooms').replace('{count}', String(roomsValue.value)))
const guestsText = computed(() => t('hotelCard.guests').replace('{count}', String(guestsValue.value)))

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
  const map: Record<HotelCardStatus, string> = {
    pending: 'hotelCard.statusPending',
    confirmed: 'hotelCard.statusConfirmed',
    checkedIn: 'hotelCard.statusCheckedIn',
    completed: 'hotelCard.statusCompleted',
    cancelled: 'hotelCard.statusCancelled'
  }
  return t(map[resolvedStatus.value])
})

const resolvedButton = computed(() => {
  if (props.buttonText) return props.buttonText
  const map: Record<HotelCardStatus, string> = {
    pending: 'hotelCard.pay',
    confirmed: 'hotelCard.detail',
    checkedIn: 'hotelCard.detail',
    completed: 'hotelCard.rebook',
    cancelled: 'hotelCard.cancelled'
  }
  return t(map[resolvedStatus.value])
})

const canAct = computed(() => !props.isDisabled && resolvedStatus.value !== 'cancelled')

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('hotelCard.title'), props.name, props.checkIn, props.checkOut, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleAction = () => {
  if (!canAct.value) return
  emit('onAction', resolvedStatus.value)
}

defineExpose<SeeHotelCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get nights() {
    return nightsValue.value
  },
  get price() {
    return priceText.value
  },
  get rating() {
    return ratingValue.value
  }
})
</script>

<style lang="scss" scoped>
.see-hotel-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-hotel-card--disabled {
  opacity: 0.55;
}

.see-hotel-card__header {
  display: flex;
  gap: 20rpx;
}

.see-hotel-card__image {
  flex-shrink: 0;
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background: #f2f3f5;
}

.see-hotel-card__info {
  display: flex;
  overflow: hidden;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
}

.see-hotel-card__title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-hotel-card__name {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: #1d2129;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-hotel-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #00b42a;
  background: #e8ffea;
}

.see-hotel-card--pending .see-hotel-card__status {
  color: #ff7d00;
  background: #fff7e8;
}

.see-hotel-card--checkedIn .see-hotel-card__status {
  color: #165dff;
  background: #e8f3ff;
}

.see-hotel-card--completed .see-hotel-card__status,
.see-hotel-card--cancelled .see-hotel-card__status {
  color: #86909c;
  background: #f2f3f5;
}

.see-hotel-card__rating-text {
  font-size: 24rpx;
  font-weight: 600;
  color: #ff7d00;
}

.see-hotel-card__room,
.see-hotel-card__address {
  overflow: hidden;
  font-size: 24rpx;
  color: #86909c;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-hotel-card__stay {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: #f7f8fa;
}

.see-hotel-card__date {
  display: flex;
  flex-direction: column;
}

.see-hotel-card__date--out {
  align-items: flex-end;
}

.see-hotel-card__label {
  font-size: 22rpx;
  color: #86909c;
}

.see-hotel-card__date-text {
  margin-top: 4rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #1d2129;
}

.see-hotel-card--cancelled .see-hotel-card__date-text {
  color: #86909c;
  text-decoration: line-through;
}

.see-hotel-card__nights {
  padding: 4rpx 16rpx;
  border: 1rpx solid #c9cdd4;
  border-radius: 999rpx;
}

.see-hotel-card__nights-text {
  font-size: 22rpx;
  color: #4e5969;
}

.see-hotel-card__guests {
  display: flex;
  gap: 24rpx;
  margin-top: 12rpx;
}

.see-hotel-card__guests-text {
  font-size: 24rpx;
  color: #4e5969;
}

.see-hotel-card__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20rpx;
}

.see-hotel-card__price {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
}

.see-hotel-card__price-label {
  font-size: 24rpx;
  color: #86909c;
}

.see-hotel-card__amount {
  font-size: 36rpx;
  font-weight: 600;
  color: #f53f3f;
}

.see-hotel-card--cancelled .see-hotel-card__amount {
  color: #86909c;
  text-decoration: line-through;
}

.see-hotel-card__button {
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

.see-hotel-card__button-text {
  font-size: 26rpx;
  color: #165dff;
}

.see-hotel-card--pending .see-hotel-card__button {
  background: #165dff;
}

.see-hotel-card--pending .see-hotel-card__button-text {
  color: #fff;
}

.see-hotel-card__button--disabled {
  border-color: #e5e6eb;
  background: #f2f3f5;
}

.see-hotel-card__button--disabled .see-hotel-card__button-text {
  color: #c9cdd4;
}
</style>
