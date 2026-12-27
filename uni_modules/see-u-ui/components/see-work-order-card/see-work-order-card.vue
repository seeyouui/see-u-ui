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
    <view v-if="isShowActions" class="see-work-order-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-work-order-card__button"
        :class="[button.buttonClass, { 'see-work-order-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-work-order-card__button-text" :class="button.textClass">{{ button.label }}</text>
      </view>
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
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import type { SeeWorkOrderCardEmits, SeeWorkOrderCardExpose, SeeWorkOrderCardProps, WorkOrderCardPriority } from './type'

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
const card = useRecordCard(props, emit, 'workOrderCard', ['open', 'processing', 'resolved', 'closed', 'canceled'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'orderNo', () => t('workOrderCard.copy'))

const PRIORITIES: WorkOrderCardPriority[] = ['low', 'medium', 'high', 'urgent']

const resolvedPriority = computed<WorkOrderCardPriority>(() => (PRIORITIES.includes(props.priority) ? props.priority : 'medium'))

const priorityText = computed(() => {
  const map: Record<WorkOrderCardPriority, string> = {
    low: 'workOrderCard.priorityLow',
    medium: 'workOrderCard.priorityMedium',
    high: 'workOrderCard.priorityHigh',
    urgent: 'workOrderCard.priorityUrgent'
  }
  return t(map[resolvedPriority.value])
})

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('workOrderCard.title'), props.title, props.orderNo, priorityText.value, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    accept: () => emit('onAccept'),
    start: () => emit('onStart'),
    resolve: () => emit('onResolve'),
    complete: () => emit('onComplete'),
    detail: (status) => emit('onDetail', status),
    reopen: (status) => emit('onReopen', status)
  },
  (status) => {
    if (status === 'open')
      return [
        ['accept', 'plain'],
        ['start', 'primary']
      ]
    if (status === 'processing')
      return [
        ['resolve', 'plain'],
        ['complete', 'primary']
      ]
    return [['detail', 'plain'], 'reopen']
  }
)

defineExpose<SeeWorkOrderCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get priority() {
    return resolvedPriority.value
  },
  accept: () => run('accept'),
  start: () => run('start'),
  resolve: () => run('resolve'),
  complete: () => run('complete'),
  reopen: () => run('reopen'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-work-order-card', $title: title);

@include see-card-statuses(
  '.see-work-order-card',
  primary,
  (
    processing: warning,
    resolved: success,
    closed canceled: muted
  )
);

@include see-card-number('.see-work-order-card');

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

@include see-card-meta-rows('.see-work-order-card');

.see-work-order-card__description {
  @include see-card-description;
}

@include see-card-actions('.see-work-order-card');

@include see-card-button-states('.see-work-order-card');
</style>
