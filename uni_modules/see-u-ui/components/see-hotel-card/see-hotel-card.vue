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
import { useSingleActionCard } from '../../utils/shared/record-card'
import { cardDecimals, toAmount, toCount } from '../../utils/shared/card-values'
import type { SeeHotelCardEmits, SeeHotelCardExpose, SeeHotelCardProps } from './type'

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
const { t, resolvedStatus, statusText, handleClick, resolvedButton, handleAction, canAct } = useSingleActionCard(
  props,
  emit,
  'hotelCard',
  'confirmed',
  {
    pending: 'pay',
    confirmed: 'detail',
    checkedIn: 'detail',
    completed: 'rebook',
    cancelled: 'cancelled'
  },
  ['cancelled']
)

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

const priceText = computed(() => toAmount(props.price).toFixed(cardDecimals(props.decimals)))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('hotelCard.title'), props.name, props.checkIn, props.checkOut, statusText.value].filter(Boolean).join(' ')
})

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
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-hotel-card', $themed: false, $header: false);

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
  @include see-card-row;
}

.see-hotel-card__name {
  @include see-card-title($themed: false);
}

@include see-card-statuses(
  '.see-hotel-card',
  success,
  (
    pending: warning,
    checkedIn: primary,
    completed cancelled: muted
  ),
  $themed: false
);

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

@include see-card-single-action('.see-hotel-card', pending);
</style>
