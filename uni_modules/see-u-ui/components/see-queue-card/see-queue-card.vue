<template>
  <view
    class="see-queue-card"
    :class="['see-queue-card--' + resolvedStatus, { 'see-queue-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-queue-card__header">
      <text class="see-queue-card__store">{{ storeName }}</text>
      <text class="see-queue-card__status">{{ statusText }}</text>
    </view>

    <view class="see-queue-card__body">
      <view class="see-queue-card__number-box">
        <text class="see-queue-card__label">{{ t('queueCard.myNumber') }}</text>
        <text class="see-queue-card__number">{{ queueNo || '-' }}</text>
        <text v-if="typeText" class="see-queue-card__type">{{ typeText }}</text>
      </view>
      <view class="see-queue-card__stats">
        <view class="see-queue-card__stat">
          <text class="see-queue-card__stat-value">{{ aheadCount }}</text>
          <text class="see-queue-card__stat-label">{{ t('queueCard.ahead') }}</text>
        </view>
        <view class="see-queue-card__divider" />
        <view class="see-queue-card__stat">
          <text class="see-queue-card__stat-value">{{ waitCount }}</text>
          <text class="see-queue-card__stat-label">{{ t('queueCard.wait') }}</text>
        </view>
      </view>
    </view>

    <view v-if="tipText || currentNo" class="see-queue-card__tip">
      <text v-if="currentNo" class="see-queue-card__current">{{ currentText }}</text>
      <text v-if="tipText" class="see-queue-card__tip-text">{{ tipText }}</text>
    </view>

    <view v-if="showActions" class="see-queue-card__footer">
      <view
        v-if="canCancel"
        class="see-queue-card__button see-queue-card__button--plain"
        role="button"
        :aria-label="resolvedCancel"
        @tap.stop="handleCancel"
      >
        <text class="see-queue-card__button-text see-queue-card__button-text--plain">{{ resolvedCancel }}</text>
      </view>
      <view v-if="isShowRefresh" class="see-queue-card__button" role="button" :aria-label="resolvedRefresh" @tap.stop="handleRefresh">
        <text class="see-queue-card__button-text">{{ resolvedRefresh }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeQueueCard 排队卡片
 * @description 排队取号卡片：展示门店、我的号码、桌型、前方等待数、预计等待分钟、当前叫号与提示，支持排队中/已叫号/已过号/已完成状态，以及取消排队与刷新按钮。
 * @tutorial https://www.seeuui.cn/components/queue-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { QueueCardStatus, SeeQueueCardEmits, SeeQueueCardExpose, SeeQueueCardProps } from './type'

defineOptions({ name: 'SeeQueueCard' })

const props = withDefaults(defineProps<SeeQueueCardProps>(), {
  storeName: '',
  queueNo: '',
  typeText: '',
  currentNo: '',
  ahead: 0,
  waitMinutes: 0,
  tipText: '',
  status: 'waiting',
  statusText: '',
  cancelText: '',
  refreshText: '',
  isShowCancel: true,
  isShowRefresh: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeQueueCardEmits>()
const { t } = useI18n()

const STATUSES: QueueCardStatus[] = ['waiting', 'called', 'passed', 'done']

const resolvedStatus = computed<QueueCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'waiting'))

const toCount = (value: unknown) => {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.floor(n))
}

const aheadCount = computed(() => toCount(props.ahead))
const waitCount = computed(() => toCount(props.waitMinutes))

const statusText = computed(() => {
  if (props.statusText) return props.statusText
  const map: Record<QueueCardStatus, string> = {
    waiting: 'queueCard.waiting',
    called: 'queueCard.called',
    passed: 'queueCard.passed',
    done: 'queueCard.done'
  }
  return t(map[resolvedStatus.value])
})

const currentText = computed(() => t('queueCard.current').replace('{no}', props.currentNo))

const canCancel = computed(() => props.isShowCancel && !props.isDisabled && (resolvedStatus.value === 'waiting' || resolvedStatus.value === 'called'))

const showActions = computed(() => !props.isDisabled && (canCancel.value || props.isShowRefresh))

const resolvedCancel = computed(() => props.cancelText || t('queueCard.cancel'))
const resolvedRefresh = computed(() => props.refreshText || t('queueCard.refresh'))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('queueCard.title'), props.storeName, props.queueNo, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleCancel = () => {
  if (!canCancel.value) return
  emit('onCancel')
}

const handleRefresh = () => {
  if (props.isDisabled || !props.isShowRefresh) return
  emit('onRefresh')
}

defineExpose<SeeQueueCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get ahead() {
    return aheadCount.value
  },
  get waitMinutes() {
    return waitCount.value
  }
})
</script>

<style lang="scss" scoped>
.see-queue-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-queue-card--disabled {
  opacity: 0.55;
}

.see-queue-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-queue-card__store {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: 28rpx;
  font-weight: 600;
  color: #303133;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-queue-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #165dff;
  background: #e8f3ff;
}

.see-queue-card--called .see-queue-card__status {
  color: #fff;
  background: #f53f3f;
}

.see-queue-card--passed .see-queue-card__status,
.see-queue-card--done .see-queue-card__status {
  color: #909399;
  background: #f2f3f5;
}

.see-queue-card__body {
  display: flex;
  align-items: center;
  margin-top: 20rpx;
}

.see-queue-card__number-box {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  min-width: 0;
}

.see-queue-card__label {
  font-size: 22rpx;
  color: #909399;
}

.see-queue-card__number {
  margin-top: 4rpx;
  font-size: 64rpx;
  font-weight: 700;
  line-height: 1.2;
  color: #165dff;
}

.see-queue-card--called .see-queue-card__number {
  color: #f53f3f;
}

.see-queue-card--passed .see-queue-card__number,
.see-queue-card--done .see-queue-card__number {
  color: #909399;
}

.see-queue-card__type {
  margin-top: 4rpx;
  font-size: 22rpx;
  color: #606266;
}

.see-queue-card__stats {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-around;
  padding: 16rpx 0;
  border-radius: 16rpx;
  background: #f7f8fa;
}

.see-queue-card__stat {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.see-queue-card__stat-value {
  font-size: 36rpx;
  font-weight: 600;
  color: #303133;
}

.see-queue-card__stat-label {
  margin-top: 4rpx;
  font-size: 22rpx;
  color: #909399;
}

.see-queue-card__divider {
  width: 1rpx;
  height: 48rpx;
  background: #e5e6eb;
}

.see-queue-card__tip {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 18rpx;
  font-size: 24rpx;
  color: #606266;
}

.see-queue-card__current {
  color: #165dff;
}

.see-queue-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 22rpx;
}

.see-queue-card__button {
  padding: 10rpx 28rpx;
  border: 1rpx solid #165dff;
  border-radius: 999rpx;
  background: #165dff;
}

.see-queue-card__button--plain {
  border-color: #dcdfe6;
  background: #fff;
}

.see-queue-card__button-text {
  font-size: 26rpx;
  color: #fff;
}

.see-queue-card__button-text--plain {
  color: #606266;
}
</style>
