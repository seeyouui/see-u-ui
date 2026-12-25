<template>
  <view
    class="see-visitor-card"
    :class="['see-visitor-card--' + resolvedStatus, { 'see-visitor-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-visitor-card__header">
      <view class="see-visitor-card__name-wrap">
        <text class="see-visitor-card__name">{{ visitorName }}</text>
        <text v-if="company" class="see-visitor-card__company">{{ company }}</text>
      </view>
      <text class="see-visitor-card__status">{{ statusText }}</text>
    </view>
    <view v-if="phone" class="see-visitor-card__meta-row see-visitor-card__phone">
      <text class="see-visitor-card__label">{{ t('visitorCard.phone') }}</text>
      <text class="see-visitor-card__meta-text">{{ phone }}</text>
    </view>
    <view v-if="visitNo" class="see-visitor-card__no-row">
      <text class="see-visitor-card__no">{{ t('visitorCard.visitNo') }} {{ visitNo }}</text>
      <view v-if="canCopy" class="see-visitor-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-visitor-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="host" class="see-visitor-card__meta-row see-visitor-card__host">
      <text class="see-visitor-card__label">{{ t('visitorCard.host') }}</text>
      <text class="see-visitor-card__meta-text">{{ host }}</text>
    </view>
    <view v-if="visitTime" class="see-visitor-card__meta-row see-visitor-card__time">
      <text class="see-visitor-card__label">{{ t('visitorCard.visitTime') }}</text>
      <text class="see-visitor-card__meta-text">{{ visitTime }}</text>
    </view>
    <view v-if="location" class="see-visitor-card__meta-row see-visitor-card__location">
      <text class="see-visitor-card__label">{{ t('visitorCard.location') }}</text>
      <text class="see-visitor-card__meta-text">{{ location }}</text>
    </view>
    <text v-if="purpose" class="see-visitor-card__purpose">{{ t('visitorCard.purpose') }}：{{ purpose }}</text>
    <view v-if="showActions" class="see-visitor-card__footer">
      <template v-if="isPending && isApprover">
        <view
          class="see-visitor-card__button see-visitor-card__button--reject"
          :class="{ 'see-visitor-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedReject"
          @tap.stop="handleReject"
        >
          <text class="see-visitor-card__button-text see-visitor-card__button-text--reject">{{ resolvedReject }}</text>
        </view>
        <view
          class="see-visitor-card__button see-visitor-card__button--primary"
          :class="{ 'see-visitor-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedApprove"
          @tap.stop="handleApprove"
        >
          <text class="see-visitor-card__button-text see-visitor-card__button-text--primary">{{ resolvedApprove }}</text>
        </view>
      </template>
      <view
        v-else-if="isPending"
        class="see-visitor-card__button see-visitor-card__button--cancel"
        :class="{ 'see-visitor-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedCancel"
        @tap.stop="handleCancel"
      >
        <text class="see-visitor-card__button-text see-visitor-card__button-text--cancel">{{ resolvedCancel }}</text>
      </view>
      <template v-else-if="isApproved">
        <view
          class="see-visitor-card__button"
          :class="{ 'see-visitor-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedPass"
          @tap.stop="handleShowPass"
        >
          <text class="see-visitor-card__button-text">{{ resolvedPass }}</text>
        </view>
        <view
          class="see-visitor-card__button see-visitor-card__button--primary"
          :class="{ 'see-visitor-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedCheckIn"
          @tap.stop="handleCheckIn"
        >
          <text class="see-visitor-card__button-text see-visitor-card__button-text--primary">{{ resolvedCheckIn }}</text>
        </view>
      </template>
      <view
        v-else
        class="see-visitor-card__button"
        :class="{ 'see-visitor-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-visitor-card__button-text">{{ resolvedDetail }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeVisitorCard 访客卡片
 * @description 访客卡片：展示访客姓名、单位、电话、访客单号/通行码（可复制）、被访人、来访时间、地点/门岗与来访事由，支持待审批/已通过/已签到/已完成/已驳回/已过期状态；待审批时访客视角显示取消预约按钮，审批人视角显示驳回与同意按钮，已通过时显示出示通行证与签到按钮，其他状态显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/visitor-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { SeeVisitorCardEmits, SeeVisitorCardExpose, SeeVisitorCardProps, VisitorCardStatus } from './type'

defineOptions({ name: 'SeeVisitorCard' })

const props = withDefaults(defineProps<SeeVisitorCardProps>(), {
  visitorName: '',
  company: '',
  phone: '',
  visitNo: '',
  host: '',
  visitTime: '',
  location: '',
  purpose: '',
  status: 'pending',
  isApprover: false,
  cancelText: '',
  approveText: '',
  rejectText: '',
  passText: '',
  checkInText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeVisitorCardEmits>()
const { t } = useI18n()

const STATUSES: VisitorCardStatus[] = ['pending', 'approved', 'checkedIn', 'completed', 'rejected', 'expired']

const resolvedStatus = computed<VisitorCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'pending'))

const isPending = computed(() => resolvedStatus.value === 'pending')

const isApproved = computed(() => resolvedStatus.value === 'approved')

const showActions = computed(() => props.isShowActions)

const statusText = computed(() => {
  const map: Record<VisitorCardStatus, string> = {
    pending: 'visitorCard.statusPending',
    approved: 'visitorCard.statusApproved',
    checkedIn: 'visitorCard.statusCheckedIn',
    completed: 'visitorCard.statusCompleted',
    rejected: 'visitorCard.statusRejected',
    expired: 'visitorCard.statusExpired'
  }
  return t(map[resolvedStatus.value])
})

const resolvedCancel = computed(() => props.cancelText || t('visitorCard.cancel'))

const resolvedApprove = computed(() => props.approveText || t('visitorCard.approve'))

const resolvedReject = computed(() => props.rejectText || t('visitorCard.reject'))

const resolvedPass = computed(() => props.passText || t('visitorCard.pass'))

const resolvedCheckIn = computed(() => props.checkInText || t('visitorCard.checkIn'))

const resolvedDetail = computed(() => props.detailText || t('visitorCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('visitorCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.visitNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('visitorCard.title'), props.visitorName, props.visitNo, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleCancel = () => {
  if (props.isDisabled || !isPending.value || props.isApprover) return
  emit('onCancel')
}

const handleApprove = () => {
  if (props.isDisabled || !isPending.value || !props.isApprover) return
  emit('onApprove')
}

const handleReject = () => {
  if (props.isDisabled || !isPending.value || !props.isApprover) return
  emit('onReject')
}

const handleShowPass = () => {
  if (props.isDisabled || !isApproved.value) return
  emit('onShowPass')
}

const handleCheckIn = () => {
  if (props.isDisabled || !isApproved.value) return
  emit('onCheckIn')
}

const handleDetail = () => {
  if (props.isDisabled || isPending.value || isApproved.value) return
  emit('onDetail', resolvedStatus.value)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const no = String(props.visitNo)
  uni.setClipboardData({
    data: no,
    success: () => emit('onCopy', no)
  })
}

defineExpose<SeeVisitorCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  cancel: handleCancel,
  approve: handleApprove,
  reject: handleReject,
  showPass: handleShowPass,
  checkIn: handleCheckIn,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-visitor-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-visitor-card--disabled {
  opacity: 0.55;
}

.see-visitor-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-visitor-card__name-wrap {
  display: flex;
  overflow: hidden;
  flex: 1;
  align-items: baseline;
  gap: 12rpx;
  min-width: 0;
}

.see-visitor-card__company {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-visitor-card__name {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-visitor-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-visitor-card--approved .see-visitor-card__status,
.see-visitor-card--checkedIn .see-visitor-card__status,
.see-visitor-card--completed .see-visitor-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-visitor-card--rejected .see-visitor-card__status {
  color: var(--see-error-dark, #f53f3f);
  background: var(--see-error-light, #ffece8);
}

.see-visitor-card--expired .see-visitor-card__status {
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-visitor-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-visitor-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-visitor-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-visitor-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

.see-visitor-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 12rpx;
}

.see-visitor-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-visitor-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-visitor-card__purpose {
  display: -webkit-box;
  overflow: hidden;
  margin-top: 16rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  color: var(--see-content-color, #4e5969);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.see-visitor-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-visitor-card__button {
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

.see-visitor-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-visitor-card__button--cancel,
.see-visitor-card__button--reject {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-visitor-card__button-text--cancel,
.see-visitor-card__button-text--reject {
  color: var(--see-content-color, #4e5969);
}

.see-visitor-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-visitor-card__button-text--primary {
  color: #fff;
}

.see-visitor-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-visitor-card__button--disabled .see-visitor-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
