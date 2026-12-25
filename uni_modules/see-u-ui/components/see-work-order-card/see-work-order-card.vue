<template>
  <view
    class="see-work-order-card"
    :class="['see-work-order-card--' + resolvedStatus, { 'see-work-order-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-work-order-card__header">
      <text class="see-work-order-card__title">{{ title }}</text>
      <text class="see-work-order-card__status">{{ statusText }}</text>
    </view>
    <view v-if="orderNo" class="see-work-order-card__no-row">
      <text class="see-work-order-card__no">{{ t('workOrderCard.orderNo') }} {{ orderNo }}</text>
      <view v-if="canCopy" class="see-work-order-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-work-order-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view class="see-work-order-card__tags">
      <text class="see-work-order-card__priority" :class="'see-work-order-card__priority--' + resolvedPriority">
        {{ t('workOrderCard.priority') }}：{{ priorityText }}
      </text>
      <text v-if="category" class="see-work-order-card__category">{{ t('workOrderCard.category') }}：{{ category }}</text>
    </view>
    <view v-if="reporter" class="see-work-order-card__meta-row see-work-order-card__reporter">
      <text class="see-work-order-card__label">{{ t('workOrderCard.reporter') }}</text>
      <text class="see-work-order-card__meta-text">{{ reporter }}</text>
    </view>
    <view v-if="assignee" class="see-work-order-card__meta-row see-work-order-card__assignee">
      <text class="see-work-order-card__label">{{ t('workOrderCard.assignee') }}</text>
      <text class="see-work-order-card__meta-text">{{ assignee }}</text>
    </view>
    <view v-if="createdTime" class="see-work-order-card__meta-row see-work-order-card__created">
      <text class="see-work-order-card__label">{{ t('workOrderCard.createdTime') }}</text>
      <text class="see-work-order-card__meta-text">{{ createdTime }}</text>
    </view>
    <view v-if="dueTime" class="see-work-order-card__meta-row see-work-order-card__due">
      <text class="see-work-order-card__label">{{ t('workOrderCard.dueTime') }}</text>
      <text class="see-work-order-card__meta-text">{{ dueTime }}</text>
    </view>
    <text v-if="description" class="see-work-order-card__description">{{ t('workOrderCard.description') }}：{{ description }}</text>
    <view v-if="showActions" class="see-work-order-card__footer">
      <template v-if="isOpen">
        <view
          class="see-work-order-card__button"
          :class="{ 'see-work-order-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedAccept"
          @tap.stop="handleAccept"
        >
          <text class="see-work-order-card__button-text">{{ resolvedAccept }}</text>
        </view>
        <view
          class="see-work-order-card__button see-work-order-card__button--primary"
          :class="{ 'see-work-order-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedStart"
          @tap.stop="handleStart"
        >
          <text class="see-work-order-card__button-text see-work-order-card__button-text--primary">{{ resolvedStart }}</text>
        </view>
      </template>
      <template v-else-if="isProcessing">
        <view
          class="see-work-order-card__button"
          :class="{ 'see-work-order-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedResolve"
          @tap.stop="handleResolve"
        >
          <text class="see-work-order-card__button-text">{{ resolvedResolve }}</text>
        </view>
        <view
          class="see-work-order-card__button see-work-order-card__button--primary"
          :class="{ 'see-work-order-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedComplete"
          @tap.stop="handleComplete"
        >
          <text class="see-work-order-card__button-text see-work-order-card__button-text--primary">{{ resolvedComplete }}</text>
        </view>
      </template>
      <template v-else>
        <view
          class="see-work-order-card__button"
          :class="{ 'see-work-order-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedDetail"
          @tap.stop="handleDetail"
        >
          <text class="see-work-order-card__button-text">{{ resolvedDetail }}</text>
        </view>
        <view
          class="see-work-order-card__button see-work-order-card__button--reopen"
          :class="{ 'see-work-order-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedReopen"
          @tap.stop="handleReopen"
        >
          <text class="see-work-order-card__button-text see-work-order-card__button-text--reopen">{{ resolvedReopen }}</text>
        </view>
      </template>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeWorkOrderCard 工单卡片
 * @description 工单卡片：展示工单标题、工单编号（可复制）、优先级、分类、报修人、处理人、创建时间、截止时间与问题描述，支持待受理/处理中/已解决/已关闭/已取消状态；待受理时显示接单与开始处理按钮，处理中显示解决与完成按钮，已解决/已关闭/已取消显示查看详情与重新打开按钮。
 * @tutorial https://www.seeuui.cn/components/work-order-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { SeeWorkOrderCardEmits, SeeWorkOrderCardExpose, SeeWorkOrderCardProps, WorkOrderCardPriority, WorkOrderCardStatus } from './type'

defineOptions({ name: 'SeeWorkOrderCard' })

const props = withDefaults(defineProps<SeeWorkOrderCardProps>(), {
  title: '',
  orderNo: '',
  priority: 'medium',
  category: '',
  reporter: '',
  assignee: '',
  createdTime: '',
  dueTime: '',
  description: '',
  status: 'open',
  acceptText: '',
  startText: '',
  resolveText: '',
  completeText: '',
  detailText: '',
  reopenText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeWorkOrderCardEmits>()
const { t } = useI18n()

const STATUSES: WorkOrderCardStatus[] = ['open', 'processing', 'resolved', 'closed', 'canceled']

const PRIORITIES: WorkOrderCardPriority[] = ['low', 'medium', 'high', 'urgent']

const resolvedStatus = computed<WorkOrderCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'open'))

const resolvedPriority = computed<WorkOrderCardPriority>(() => (PRIORITIES.includes(props.priority) ? props.priority : 'medium'))

const isOpen = computed(() => resolvedStatus.value === 'open')

const isProcessing = computed(() => resolvedStatus.value === 'processing')

const isFinished = computed(() => !isOpen.value && !isProcessing.value)

const showActions = computed(() => props.isShowActions)

const statusText = computed(() => {
  const map: Record<WorkOrderCardStatus, string> = {
    open: 'workOrderCard.statusOpen',
    processing: 'workOrderCard.statusProcessing',
    resolved: 'workOrderCard.statusResolved',
    closed: 'workOrderCard.statusClosed',
    canceled: 'workOrderCard.statusCanceled'
  }
  return t(map[resolvedStatus.value])
})

const priorityText = computed(() => {
  const map: Record<WorkOrderCardPriority, string> = {
    low: 'workOrderCard.priorityLow',
    medium: 'workOrderCard.priorityMedium',
    high: 'workOrderCard.priorityHigh',
    urgent: 'workOrderCard.priorityUrgent'
  }
  return t(map[resolvedPriority.value])
})

const resolvedAccept = computed(() => props.acceptText || t('workOrderCard.accept'))

const resolvedStart = computed(() => props.startText || t('workOrderCard.start'))

const resolvedResolve = computed(() => props.resolveText || t('workOrderCard.resolve'))

const resolvedComplete = computed(() => props.completeText || t('workOrderCard.complete'))

const resolvedDetail = computed(() => props.detailText || t('workOrderCard.detail'))

const resolvedReopen = computed(() => props.reopenText || t('workOrderCard.reopen'))

const resolvedCopy = computed(() => props.copyText || t('workOrderCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.orderNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('workOrderCard.title'), props.title, props.orderNo, priorityText.value, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleAccept = () => {
  if (props.isDisabled || !isOpen.value) return
  emit('onAccept')
}

const handleStart = () => {
  if (props.isDisabled || !isOpen.value) return
  emit('onStart')
}

const handleResolve = () => {
  if (props.isDisabled || !isProcessing.value) return
  emit('onResolve')
}

const handleComplete = () => {
  if (props.isDisabled || !isProcessing.value) return
  emit('onComplete')
}

const handleDetail = () => {
  if (props.isDisabled || !isFinished.value) return
  emit('onDetail', resolvedStatus.value)
}

const handleReopen = () => {
  if (props.isDisabled || !isFinished.value) return
  emit('onReopen', resolvedStatus.value)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const no = String(props.orderNo)
  uni.setClipboardData({
    data: no,
    success: () => emit('onCopy', no)
  })
}

defineExpose<SeeWorkOrderCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get priority() {
    return resolvedPriority.value
  },
  accept: handleAccept,
  start: handleStart,
  resolve: handleResolve,
  complete: handleComplete,
  reopen: handleReopen,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-work-order-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-work-order-card--disabled {
  opacity: 0.55;
}

.see-work-order-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-work-order-card__title {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-work-order-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-work-order-card--processing .see-work-order-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-work-order-card--resolved .see-work-order-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-work-order-card--closed .see-work-order-card__status,
.see-work-order-card--canceled .see-work-order-card__status {
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-work-order-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-work-order-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-work-order-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-work-order-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

.see-work-order-card__tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-work-order-card__priority,
.see-work-order-card__category {
  padding: 2rpx 12rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  color: var(--see-content-color, #4e5969);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-work-order-card__priority--high {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-work-order-card__priority--urgent {
  color: var(--see-error-dark, #f53f3f);
  background: var(--see-error-light, #ffece8);
}

.see-work-order-card__priority--low {
  color: var(--see-tips-color, #86909c);
}

.see-work-order-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 12rpx;
}

.see-work-order-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-work-order-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-work-order-card__description {
  display: -webkit-box;
  overflow: hidden;
  margin-top: 16rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  color: var(--see-content-color, #4e5969);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.see-work-order-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-work-order-card__button {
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

.see-work-order-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-work-order-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-work-order-card__button-text--primary {
  color: #fff;
}

.see-work-order-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-work-order-card__button--disabled .see-work-order-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
