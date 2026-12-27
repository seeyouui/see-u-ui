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
import { useSingleActionCard } from '../../utils/shared/record-card'
import { cardDecimals, toAmount, toCount } from '../../utils/shared/card-values'
import type { SeeParkingCardEmits, SeeParkingCardExpose, SeeParkingCardProps } from './type'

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
const { t, resolvedStatus, statusText, handleClick, resolvedButton, handleAction, canAct } = useSingleActionCard(
  props,
  emit,
  'parkingCard',
  'parking',
  {
    parking: 'parking',
    unpaid: 'unpaid',
    paid: 'paid',
    finished: 'finished'
  },
  ['paid', 'finished']
)

const durationMinutes = computed(() => toCount(props.duration))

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

const feeText = computed(() => toAmount(props.fee).toFixed(cardDecimals(props.decimals)))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('parkingCard.title'), props.plate, props.lotName, statusText.value].filter(Boolean).join(' ')
})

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
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-parking-card', $themed: false, $header: false);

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

@include see-card-statuses(
  '.see-parking-card',
  primary,
  (
    unpaid: warning,
    paid: success,
    finished: muted
  ),
  $themed: false
);

.see-parking-card__rows {
  margin-top: 18rpx;
  padding-top: 8rpx;
  border-top: 1rpx solid #f2f3f5;
}

.see-parking-card__row {
  @include see-card-row;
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

@include see-card-single-action('.see-parking-card', unpaid, $border: #ff7d00);
</style>
