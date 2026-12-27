<template>
  <view
    class="see-rent-card"
    :class="['see-rent-card--' + resolvedStatus, { 'see-rent-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-rent-card__header">
      <text class="see-rent-card__title">{{ title }}</text>
      <text class="see-rent-card__status">{{ statusText }}</text>
    </view>
    <view v-if="contractNo" class="see-rent-card__no-row">
      <text class="see-rent-card__no">{{ t('rentCard.contractNo') }} {{ contractNo }}</text>
      <view v-if="canCopy" class="see-rent-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-rent-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view class="see-rent-card__amount-row">
      <text class="see-rent-card__amount-label">{{ t('rentCard.rent') }}</text>
      <view class="see-rent-card__amount">
        <text v-if="currency" class="see-rent-card__currency">{{ currency }}</text>
        <text class="see-rent-card__amount-text">{{ rentText }}</text>
        <text class="see-rent-card__amount-unit">{{ t('rentCard.perMonth') }}</text>
      </view>
    </view>
    <view v-if="landlord || address" class="see-rent-card__meta-row see-rent-card__party-row">
      <view v-if="landlord" class="see-rent-card__landlord">
        <text class="see-rent-card__label">{{ t('rentCard.landlord') }}</text>
        <text class="see-rent-card__meta-text">{{ landlord }}</text>
      </view>
      <view v-if="address" class="see-rent-card__address">
        <text class="see-rent-card__label">{{ t('rentCard.address') }}</text>
        <text class="see-rent-card__meta-text">{{ address }}</text>
      </view>
    </view>
    <view v-if="period || dueDate" class="see-rent-card__meta-row see-rent-card__period-row">
      <view v-if="period" class="see-rent-card__period">
        <text class="see-rent-card__label">{{ t('rentCard.period') }}</text>
        <text class="see-rent-card__meta-text">{{ period }}</text>
      </view>
      <view v-if="dueDate" class="see-rent-card__due">
        <text class="see-rent-card__label">{{ t('rentCard.dueDate') }}</text>
        <text class="see-rent-card__due-text">{{ dueDate }}</text>
      </view>
    </view>
    <view v-if="isShowActions" class="see-rent-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-rent-card__button"
        :class="[button.buttonClass, { 'see-rent-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-rent-card__button-text" :class="button.textClass">{{ button.label }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeRentCard 租赁卡片
 * @description 公寓/房屋租赁与租约卡片：展示房源/单元标题、合同编号（可复制）、房东/经纪人、月租金与货币、租期、下次应付日、地址，支持履约中/即将到期/已逾期/续租中/已结束状态；即将到期与已逾期显示查看详情与缴纳租金按钮，履约中与续租中显示查看详情与续租按钮，已结束显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/rent-card/
 */
import { computed } from 'vue'
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import { cardDecimals, toAmount } from '../../utils/shared/card-values'
import type { SeeRentCardEmits, SeeRentCardExpose, SeeRentCardProps } from './type'

defineOptions({ name: 'SeeRentCard' })

const props = withDefaults(defineProps<SeeRentCardProps>(), {
  title: '',
  contractNo: '',
  landlord: '',
  rent: 0,
  decimals: 2,
  currency: '¥',
  period: '',
  dueDate: '',
  address: '',
  status: 'active',
  payText: '',
  renewText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeRentCardEmits>()
const card = useRecordCard(props, emit, 'rentCard', ['active', 'dueSoon', 'overdue', 'renewing', 'ended'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'contractNo', () => t('rentCard.copy'))

const rentValue = computed(() => toAmount(props.rent))

const rentText = computed(() => rentValue.value.toFixed(cardDecimals(props.decimals)))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('rentCard.title'), props.title, props.contractNo, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    pay: (status) => emit('onPay', status),
    renew: (status) => emit('onRenew', status),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status === 'dueSoon' || status === 'overdue') return ['detail', ['pay', 'primary']]
    if (status === 'active' || status === 'renewing') return ['detail', ['renew', 'primary']]
    return ['detail']
  }
)

defineExpose<SeeRentCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get rent() {
    return rentValue.value
  },
  get rentText() {
    return rentText.value
  },
  pay: () => run('pay'),
  renew: () => run('renew'),
  detail: () => run('detail'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-rent-card');

.see-rent-card__title {
  overflow: hidden;
  flex: 1;
  min-width: 0;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

@include see-card-statuses(
  '.see-rent-card',
  muted,
  (
    active: primary,
    dueSoon renewing: warning,
    overdue: danger
  )
);

@include see-card-number('.see-rent-card');

.see-rent-card__amount-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-rent-card__amount-label {
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-rent-card__amount {
  display: flex;
  align-items: baseline;
  color: var(--see-main-color, #1d2129);
}

.see-rent-card__currency {
  margin-right: 4rpx;
  font-size: 28rpx;
  font-weight: 600;
}

.see-rent-card__amount-text {
  font-size: 44rpx;
  font-weight: 700;
}

.see-rent-card__amount-unit {
  margin-left: 6rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #86909c);
}

.see-rent-card--overdue .see-rent-card__amount {
  color: var(--see-error-dark, #f53f3f);
}

.see-rent-card--ended .see-rent-card__amount {
  color: var(--see-tips-color, #86909c);
}

@include see-card-meta-rows('.see-rent-card', 16rpx) {
  .see-rent-card__party-row {
    margin-top: 20rpx;
  }
}

.see-rent-card__landlord,
.see-rent-card__address,
.see-rent-card__period,
.see-rent-card__due {
  @include see-card-field;
}

.see-rent-card__due-text {
  font-size: 26rpx;
  font-weight: 600;
  color: var(--see-primary, #165dff);
}

.see-rent-card--dueSoon .see-rent-card__due-text {
  color: var(--see-warning-dark, #ff7d00);
}

.see-rent-card--overdue .see-rent-card__due-text {
  color: var(--see-error-dark, #f53f3f);
}

.see-rent-card--ended .see-rent-card__due-text {
  color: var(--see-tips-color, #86909c);
}

@include see-card-actions('.see-rent-card', detail);

@include see-card-button-states('.see-rent-card');
</style>
