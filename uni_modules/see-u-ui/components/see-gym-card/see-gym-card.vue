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
    <view v-if="showActions" class="see-gym-card__footer">
      <view
        class="see-gym-card__button"
        :class="[
          secondaryAction === 'cancel' ? 'see-gym-card__button--cancel' : 'see-gym-card__button--detail',
          { 'see-gym-card__button--disabled': isDisabled }
        ]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="secondaryAction === 'cancel' ? resolvedCancel : resolvedDetail"
        @tap.stop="secondaryAction === 'cancel' ? handleCancel() : handleDetail()"
      >
        <text
          class="see-gym-card__button-text"
          :class="secondaryAction === 'cancel' ? 'see-gym-card__button-text--cancel' : 'see-gym-card__button-text--detail'"
        >
          {{ secondaryAction === 'cancel' ? resolvedCancel : resolvedDetail }}
        </text>
      </view>
      <view
        class="see-gym-card__button see-gym-card__button--primary"
        :class="{ 'see-gym-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="primaryLabel"
        @tap.stop="handlePrimary"
      >
        <text class="see-gym-card__button-text see-gym-card__button-text--primary">{{ primaryLabel }}</text>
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
import { useI18n } from '../../locale'
import type { GymCardStatus, SeeGymCardEmits, SeeGymCardExpose, SeeGymCardProps } from './type'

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
const { t } = useI18n()

const STATUSES: GymCardStatus[] = ['active', 'booked', 'checkedIn', 'completed', 'expired', 'frozen']

const resolvedStatus = computed<GymCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'active'))

const showActions = computed(() => props.isShowActions)

const isPresent = (v: unknown) => v !== '' && v !== null && v !== undefined && !(typeof v === 'number' && !Number.isFinite(v))

const parseNumber = (v: unknown): number | null => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  if (typeof v !== 'string') return null
  const text = v.trim()
  if (!text) return null
  const num = Number(text)
  return Number.isFinite(num) ? num : null
}

const remainingText = computed(() => {
  const v = props.remaining
  if (!isPresent(v)) return ''
  const num = parseNumber(v)
  if (num !== null) {
    if (num < 0) return ''
    const key = props.remainingUnit === 'days' ? 'gymCard.remainingDays' : 'gymCard.remainingSessions'
    return t(key, { count: Math.floor(num) })
  }
  return typeof v === 'string' ? v.trim() : ''
})

const statusText = computed(() => {
  const map: Record<GymCardStatus, string> = {
    active: 'gymCard.statusActive',
    booked: 'gymCard.statusBooked',
    checkedIn: 'gymCard.statusCheckedIn',
    completed: 'gymCard.statusCompleted',
    expired: 'gymCard.statusExpired',
    frozen: 'gymCard.statusFrozen'
  }
  return t(map[resolvedStatus.value])
})

const resolvedBook = computed(() => props.bookText || t('gymCard.book'))

const resolvedCancel = computed(() => props.cancelText || t('gymCard.cancel'))

const resolvedCheckIn = computed(() => props.checkInText || t('gymCard.checkIn'))

const resolvedRenew = computed(() => props.renewText || t('gymCard.renew'))

const resolvedUnfreeze = computed(() => props.unfreezeText || t('gymCard.unfreeze'))

const resolvedReview = computed(() => props.reviewText || t('gymCard.review'))

const resolvedDetail = computed(() => props.detailText || t('gymCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('gymCard.copy'))

const secondaryAction = computed(() => (resolvedStatus.value === 'booked' ? 'cancel' : 'detail'))

const primaryLabel = computed(() => {
  const s = resolvedStatus.value
  if (s === 'booked') return resolvedCheckIn.value
  if (s === 'expired') return resolvedRenew.value
  if (s === 'frozen') return resolvedUnfreeze.value
  if (s === 'checkedIn' || s === 'completed') return resolvedReview.value
  return resolvedBook.value
})

const canCopy = computed(() => props.isCopyable && !!props.cardCode && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('gymCard.title'), props.venue, props.cardCode, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleBook = () => {
  if (props.isDisabled || resolvedStatus.value !== 'active') return
  emit('onBook', resolvedStatus.value)
}

const handleCancel = () => {
  if (props.isDisabled || resolvedStatus.value !== 'booked') return
  emit('onCancel', resolvedStatus.value)
}

const handleCheckIn = () => {
  if (props.isDisabled || resolvedStatus.value !== 'booked') return
  emit('onCheckIn', resolvedStatus.value)
}

const handleRenew = () => {
  if (props.isDisabled || resolvedStatus.value !== 'expired') return
  emit('onRenew', resolvedStatus.value)
}

const handleUnfreeze = () => {
  if (props.isDisabled || resolvedStatus.value !== 'frozen') return
  emit('onUnfreeze', resolvedStatus.value)
}

const handleReview = () => {
  const s = resolvedStatus.value
  if (props.isDisabled || (s !== 'checkedIn' && s !== 'completed')) return
  emit('onReview', s)
}

const handleDetail = () => {
  if (props.isDisabled || resolvedStatus.value === 'booked') return
  emit('onDetail', resolvedStatus.value)
}

const handlePrimary = () => {
  const s = resolvedStatus.value
  if (s === 'booked') return handleCheckIn()
  if (s === 'expired') return handleRenew()
  if (s === 'frozen') return handleUnfreeze()
  if (s === 'checkedIn' || s === 'completed') return handleReview()
  return handleBook()
}

const handleCopy = () => {
  if (!canCopy.value) return
  const code = String(props.cardCode)
  uni.setClipboardData({
    data: code,
    success: () => emit('onCopy', code)
  })
}

defineExpose<SeeGymCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  book: handleBook,
  cancel: handleCancel,
  checkIn: handleCheckIn,
  renew: handleRenew,
  unfreeze: handleUnfreeze,
  review: handleReview,
  detail: handleDetail,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-gym-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-gym-card--disabled {
  opacity: 0.55;
}

.see-gym-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-gym-card__title-wrap {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
  flex: 1;
}

.see-gym-card__title {
  overflow: hidden;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-gym-card__plan {
  overflow: hidden;
  flex-shrink: 0;
  max-width: 40%;
  padding: 2rpx 12rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-gym-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-gym-card--active .see-gym-card__status {
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-gym-card--booked .see-gym-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-gym-card--checkedIn .see-gym-card__status,
.see-gym-card--completed .see-gym-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-gym-card--expired .see-gym-card__status {
  color: var(--see-error-dark, #f53f3f);
  background: var(--see-error-light, #ffece8);
}

.see-gym-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-gym-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-gym-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-gym-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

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
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-gym-card__coach-row,
.see-gym-card__period-row {
  justify-content: space-between;
}

.see-gym-card__coach,
.see-gym-card__location {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
}

.see-gym-card__location .see-gym-card__label {
  min-width: 0;
}

.see-gym-card__period,
.see-gym-card__remaining {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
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

.see-gym-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-gym-card__button {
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

.see-gym-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-gym-card__button--detail,
.see-gym-card__button--report {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-gym-card__button-text--detail,
.see-gym-card__button-text--report {
  color: var(--see-content-color, #4e5969);
}

.see-gym-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-gym-card__button-text--primary {
  color: #fff;
}

.see-gym-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-gym-card__button--disabled .see-gym-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
