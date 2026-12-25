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
    <view v-if="showActions" class="see-rent-card__footer">
      <view
        v-if="showDetail"
        class="see-rent-card__button see-rent-card__button--detail"
        :class="{ 'see-rent-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-rent-card__button-text see-rent-card__button-text--detail">{{ resolvedDetail }}</text>
      </view>
      <view
        v-if="primaryAction"
        class="see-rent-card__button see-rent-card__button--primary"
        :class="{ 'see-rent-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="primaryLabel"
        @tap.stop="handlePrimary"
      >
        <text class="see-rent-card__button-text see-rent-card__button-text--primary">{{ primaryLabel }}</text>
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
import { useI18n } from '../../locale'
import type { RentCardStatus, SeeRentCardEmits, SeeRentCardExpose, SeeRentCardProps } from './type'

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
const { t } = useI18n()

const STATUSES: RentCardStatus[] = ['active', 'dueSoon', 'overdue', 'renewing', 'ended']

const resolvedStatus = computed<RentCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'active'))

const showActions = computed(() => props.isShowActions)

const rentValue = computed(() => {
  const n = Number(props.rent)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, n)
})

const decimalsValue = computed(() => {
  const n = Number(props.decimals)
  if (!Number.isFinite(n)) return 2
  return Math.min(4, Math.max(0, Math.floor(n)))
})

const rentText = computed(() => rentValue.value.toFixed(decimalsValue.value))

const statusText = computed(() => {
  const map: Record<RentCardStatus, string> = {
    active: 'rentCard.statusActive',
    dueSoon: 'rentCard.statusDueSoon',
    overdue: 'rentCard.statusOverdue',
    renewing: 'rentCard.statusRenewing',
    ended: 'rentCard.statusEnded'
  }
  return t(map[resolvedStatus.value])
})

const resolvedPay = computed(() => props.payText || t('rentCard.pay'))

const resolvedRenew = computed(() => props.renewText || t('rentCard.renew'))

const resolvedDetail = computed(() => props.detailText || t('rentCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('rentCard.copy'))

const primaryAction = computed<'pay' | 'renew' | ''>(() => {
  const s = resolvedStatus.value
  if (s === 'dueSoon' || s === 'overdue') return 'pay'
  if (s === 'active' || s === 'renewing') return 'renew'
  return ''
})

const primaryLabel = computed(() => (primaryAction.value === 'pay' ? resolvedPay.value : resolvedRenew.value))

const showDetail = computed(() => true)

const canCopy = computed(() => props.isCopyable && !!props.contractNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('rentCard.title'), props.title, props.contractNo, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handlePay = () => {
  const s = resolvedStatus.value
  if (props.isDisabled || (s !== 'dueSoon' && s !== 'overdue')) return
  emit('onPay', s)
}

const handleRenew = () => {
  const s = resolvedStatus.value
  if (props.isDisabled || (s !== 'active' && s !== 'renewing')) return
  emit('onRenew', s)
}

const handleDetail = () => {
  if (props.isDisabled) return
  emit('onDetail', resolvedStatus.value)
}

const handlePrimary = () => {
  if (primaryAction.value === 'pay') return handlePay()
  if (primaryAction.value === 'renew') return handleRenew()
}

const handleCopy = () => {
  if (!canCopy.value) return
  const code = String(props.contractNo)
  uni.setClipboardData({
    data: code,
    success: () => emit('onCopy', code)
  })
}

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
  pay: handlePay,
  renew: handleRenew,
  detail: handleDetail,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-rent-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-rent-card--disabled {
  opacity: 0.55;
}

.see-rent-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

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

.see-rent-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-rent-card--active .see-rent-card__status {
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-rent-card--dueSoon .see-rent-card__status,
.see-rent-card--renewing .see-rent-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-rent-card--overdue .see-rent-card__status {
  color: var(--see-error-dark, #f53f3f);
  background: var(--see-error-light, #ffece8);
}

.see-rent-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-rent-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-rent-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-rent-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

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

.see-rent-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 16rpx;
}

.see-rent-card__party-row {
  margin-top: 20rpx;
}

.see-rent-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-rent-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-rent-card__landlord,
.see-rent-card__address,
.see-rent-card__period,
.see-rent-card__due {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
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

.see-rent-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-rent-card__button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 140rpx;
  padding: 10rpx 28rpx;
  border: 1rpx solid var(--see-primary, #165dff);
  border-radius: 999rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-rent-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-rent-card__button--detail {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-rent-card__button-text--detail {
  color: var(--see-content-color, #4e5969);
}

.see-rent-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-rent-card__button-text--primary {
  color: #fff;
}

.see-rent-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-rent-card__button--disabled .see-rent-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
