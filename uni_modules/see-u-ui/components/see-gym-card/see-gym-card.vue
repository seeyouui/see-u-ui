<template>
  <view
    class="see-gym-card"
    :class="['see-gym-card--' + resolvedStatus, { 'see-gym-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-gym-card__header">
      <view class="see-gym-card__title-wrap">
        <text class="see-gym-card__title">{{ venue }}</text>
        <text v-if="plan" class="see-gym-card__plan">{{ plan }}</text>
      </view>
      <text class="see-gym-card__status">{{ statusText }}</text>
    </view>
    <view v-if="cardCode" class="see-gym-card__no-row">
      <text class="see-gym-card__no">{{ t('gymCard.cardCode') }} {{ cardCode }}</text>
      <view v-if="canCopy" class="see-gym-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-gym-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="coach || location" class="see-gym-card__meta-row see-gym-card__coach-row">
      <view v-if="coach" class="see-gym-card__coach">
        <text class="see-gym-card__label">{{ t('gymCard.coach') }}</text>
        <text class="see-gym-card__meta-text">{{ coach }}</text>
      </view>
      <view v-if="location" class="see-gym-card__location">
        <text class="see-gym-card__label">{{ t('gymCard.location') }}</text>
        <text class="see-gym-card__meta-text">{{ location }}</text>
      </view>
    </view>
    <view v-if="period || remainingText" class="see-gym-card__meta-row see-gym-card__period-row">
      <view v-if="period" class="see-gym-card__period">
        <text class="see-gym-card__label">{{ t('gymCard.period') }}</text>
        <text class="see-gym-card__meta-text">{{ period }}</text>
      </view>
      <view v-if="remainingText" class="see-gym-card__remaining">
        <text class="see-gym-card__label">{{ t('gymCard.remaining') }}</text>
        <text class="see-gym-card__remaining-text">{{ remainingText }}</text>
      </view>
    </view>
    <view v-if="isShowActions" class="see-gym-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-gym-card__button"
        :class="[button.buttonClass, { 'see-gym-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-gym-card__button-text" :class="button.textClass">{{ button.label }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeGymCard 健身卡
 * @description 健身场馆预约与会员卡：展示场馆名称、卡号/预约码（可复制）、课程/套餐名称、教练、时间/有效期、剩余次数/天数、位置，支持生效中/已预约/已签到/已完成/已过期/已冻结状态；已预约显示取消预约与签到按钮，生效中显示查看详情与预约按钮，已过期显示查看详情与续费按钮，已冻结显示查看详情与解冻按钮，已签到与已完成显示查看详情与评价按钮。
 * @tutorial https://www.seeuui.cn/components/gym-card/
 */
import { computed } from 'vue'
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import { formatCardValue } from '../../utils/shared/card-values'
import type { SeeGymCardEmits, SeeGymCardExpose, SeeGymCardProps } from './type'

defineOptions({ name: 'SeeGymCard' })

const props = withDefaults(defineProps<SeeGymCardProps>(), {
  venue: '',
  plan: '',
  cardCode: '',
  coach: '',
  period: '',
  remaining: '',
  remainingUnit: 'sessions',
  location: '',
  status: 'active',
  bookText: '',
  cancelText: '',
  checkInText: '',
  renewText: '',
  unfreezeText: '',
  reviewText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeGymCardEmits>()
const card = useRecordCard(props, emit, 'gymCard', ['active', 'booked', 'checkedIn', 'completed', 'expired', 'frozen'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'cardCode', () => t('gymCard.copy'))

const remainingText = computed(() =>
  formatCardValue(props.remaining, (n) => {
    const key = props.remainingUnit === 'days' ? 'gymCard.remainingDays' : 'gymCard.remainingSessions'
    return t(key, { count: Math.floor(n) })
  })
)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('gymCard.title'), props.venue, props.cardCode, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    book: (status) => emit('onBook', status),
    cancel: (status) => emit('onCancel', status),
    checkIn: (status) => emit('onCheckIn', status),
    renew: (status) => emit('onRenew', status),
    unfreeze: (status) => emit('onUnfreeze', status),
    review: (status) => emit('onReview', status),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status === 'booked') return ['cancel', ['checkIn', 'primary']]
    if (status === 'expired') return ['detail', ['renew', 'primary']]
    if (status === 'frozen') return ['detail', ['unfreeze', 'primary']]
    if (status === 'checkedIn' || status === 'completed') return ['detail', ['review', 'primary']]
    return ['detail', ['book', 'primary']]
  }
)

defineExpose<SeeGymCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  book: () => run('book'),
  cancel: () => run('cancel'),
  checkIn: () => run('checkIn'),
  renew: () => run('renew'),
  unfreeze: () => run('unfreeze'),
  review: () => run('review'),
  detail: () => run('detail'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-gym-card');

.see-gym-card__title-wrap {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
  flex: 1;
}

.see-gym-card__title {
  @include see-card-title($flex: false);
}

.see-gym-card__plan {
  @include see-card-badge;
}

@include see-card-statuses(
  '.see-gym-card',
  muted,
  (
    active: primary,
    booked: warning,
    checkedIn completed: success,
    expired: danger
  )
);

@include see-card-number('.see-gym-card');

.see-gym-card__meta-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 16rpx;
}

.see-gym-card__coach-row {
  margin-top: 20rpx;
}

.see-gym-card__label {
  flex-shrink: 0;
  min-width: 96rpx;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-gym-card__meta-text {
  @include see-card-text;
}

.see-gym-card__coach-row,
.see-gym-card__period-row {
  justify-content: space-between;
}

.see-gym-card__coach,
.see-gym-card__location {
  @include see-card-field;
}

.see-gym-card__location .see-gym-card__label {
  min-width: 0;
}

.see-gym-card__period,
.see-gym-card__remaining {
  @include see-card-field;
}

.see-gym-card__remaining .see-gym-card__label {
  min-width: 0;
}

.see-gym-card__remaining-text {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--see-primary, #165dff);
}

.see-gym-card--expired .see-gym-card__remaining-text,
.see-gym-card--frozen .see-gym-card__remaining-text {
  color: var(--see-tips-color, #86909c);
}

@include see-card-actions('.see-gym-card', detail report);

@include see-card-button-states('.see-gym-card');
</style>
