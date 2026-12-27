<template>
  <view
    class="see-warranty-card"
    :class="['see-warranty-card--' + resolvedStatus, { 'see-warranty-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-warranty-card__header">
      <image v-if="image" class="see-warranty-card__image" :src="image" mode="aspectFill" />
      <view class="see-warranty-card__info">
        <view class="see-warranty-card__title-row">
          <text class="see-warranty-card__name">{{ name }}</text>
          <text class="see-warranty-card__status">{{ statusText }}</text>
        </view>
        <view v-if="warrantyNo" class="see-warranty-card__no-row">
          <text class="see-warranty-card__no">{{ t('warrantyCard.warrantyNo') }} {{ warrantyNo }}</text>
          <view v-if="canCopy" class="see-warranty-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
            <text class="see-warranty-card__copy-text">{{ resolvedCopy }}</text>
          </view>
        </view>
        <text v-if="coverage" class="see-warranty-card__coverage">{{ coverage }}</text>
      </view>
    </view>
    <view v-if="startDate || endDate" class="see-warranty-card__period">
      <view class="see-warranty-card__date">
        <text class="see-warranty-card__label">{{ t('warrantyCard.start') }}</text>
        <text class="see-warranty-card__date-text">{{ startDate }}</text>
      </view>
      <view class="see-warranty-card__date see-warranty-card__date--end">
        <text class="see-warranty-card__label">{{ t('warrantyCard.end') }}</text>
        <text class="see-warranty-card__date-text">{{ endDate }}</text>
      </view>
    </view>
    <view v-if="totalValue > 0" class="see-warranty-card__progress">
      <view class="see-warranty-card__track">
        <view class="see-warranty-card__bar" :style="{ width: percentValue + '%' }" />
      </view>
      <text class="see-warranty-card__remaining">{{ remainingText }}</text>
    </view>
    <view v-if="isShowButton" class="see-warranty-card__footer">
      <view
        class="see-warranty-card__button"
        :class="{ 'see-warranty-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedButton"
        @tap.stop="handleAction"
      >
        <text class="see-warranty-card__button-text">{{ resolvedButton }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeWarrantyCard 保修卡
 * @description 保修卡：展示商品图片、名称、保修单号（可复制）、保修起止日期、剩余天数、保修进度与保障范围，支持保障中/即将到期/已过期/售后中状态与操作按钮。
 * @tutorial https://www.seeuui.cn/components/warranty-card/
 */
import { computed } from 'vue'
import { useSingleActionCard, useCardCopy } from '../../utils/shared/record-card'
import { toCount } from '../../utils/shared/card-values'
import type { SeeWarrantyCardEmits, SeeWarrantyCardExpose, SeeWarrantyCardProps } from './type'

defineOptions({ name: 'SeeWarrantyCard' })

const props = withDefaults(defineProps<SeeWarrantyCardProps>(), {
  name: '',
  image: '',
  warrantyNo: '',
  startDate: '',
  endDate: '',
  remainingDays: 0,
  totalDays: 0,
  coverage: '',
  status: 'active',
  buttonText: '',
  copyText: '',
  isCopyable: true,
  isShowButton: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeWarrantyCardEmits>()
const { t, resolvedStatus, statusText, handleClick, resolvedButton, handleAction } = useSingleActionCard(props, emit, 'warrantyCard', 'active', {
  active: 'service',
  expiring: 'renew',
  expired: 'rebuy',
  claimed: 'progress'
})
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'warrantyNo', () => t('warrantyCard.copy'))

const totalValue = computed(() => toCount(props.totalDays))

const remainingValue = computed(() => {
  const value = toCount(props.remainingDays)
  return totalValue.value > 0 ? Math.min(value, totalValue.value) : value
})

const percentValue = computed(() => {
  if (totalValue.value <= 0) return 0
  const used = totalValue.value - remainingValue.value
  return Math.min(100, Math.max(0, Math.round((used / totalValue.value) * 100)))
})

const remainingText = computed(() => t('warrantyCard.remaining').replace('{count}', String(remainingValue.value)))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('warrantyCard.title'), props.name, props.warrantyNo, statusText.value].filter(Boolean).join(' ')
})

defineExpose<SeeWarrantyCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get remainingDays() {
    return remainingValue.value
  },
  get percent() {
    return percentValue.value
  },
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-warranty-card', $themed: false, $header: false);

.see-warranty-card__header {
  display: flex;
  gap: 20rpx;
}

.see-warranty-card__image {
  flex-shrink: 0;
  width: 128rpx;
  height: 128rpx;
  border-radius: 12rpx;
  background: #f2f3f5;
}

.see-warranty-card__info {
  display: flex;
  overflow: hidden;
  flex: 1;
  flex-direction: column;
  gap: 8rpx;
}

.see-warranty-card__title-row {
  @include see-card-row;
}

.see-warranty-card__name {
  @include see-card-title($themed: false);
}

@include see-card-statuses(
  '.see-warranty-card',
  success,
  (
    expiring: warning,
    claimed: primary,
    expired: muted
  ),
  $themed: false
);

@include see-card-number('.see-warranty-card', $themed: false, $spacing: null);

.see-warranty-card__coverage {
  overflow: hidden;
  font-size: 24rpx;
  color: #86909c;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-warranty-card__period {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: #f7f8fa;
}

.see-warranty-card__date {
  display: flex;
  flex-direction: column;
}

.see-warranty-card__date--end {
  align-items: flex-end;
}

.see-warranty-card__label {
  font-size: 22rpx;
  color: #86909c;
}

.see-warranty-card__date-text {
  margin-top: 4rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #1d2129;
}

.see-warranty-card__progress {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-warranty-card__track {
  overflow: hidden;
  flex: 1;
  height: 12rpx;
  border-radius: 999rpx;
  background: #f2f3f5;
}

.see-warranty-card__bar {
  height: 100%;
  border-radius: 999rpx;
  background: #00b42a;
}

.see-warranty-card--expiring .see-warranty-card__bar {
  background: #ff7d00;
}

.see-warranty-card--expired .see-warranty-card__bar {
  background: #c9cdd4;
}

.see-warranty-card--claimed .see-warranty-card__bar {
  background: #165dff;
}

.see-warranty-card__remaining {
  flex-shrink: 0;
  font-size: 24rpx;
  color: #4e5969;
}

.see-warranty-card__footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}

@include see-card-single-action('.see-warranty-card', expiring, $border: #ff7d00);
</style>
