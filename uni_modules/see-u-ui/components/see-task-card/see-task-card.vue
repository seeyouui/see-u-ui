<template>
  <view
    class="see-task-card"
    :class="['see-task-card--' + resolvedStatus, { 'see-task-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-task-card__main">
      <view class="see-task-card__content">
        <view class="see-task-card__title-row">
          <text class="see-task-card__title">{{ title }}</text>
          <text v-if="rewardText" class="see-task-card__reward">{{ rewardText }}</text>
        </view>
        <text v-if="desc" class="see-task-card__desc">{{ desc }}</text>
        <view v-if="targetCount > 0" class="see-task-card__progress">
          <view class="see-task-card__track" role="progressbar" :aria-valuenow="percent" :aria-valuemin="0" :aria-valuemax="100">
            <view class="see-task-card__bar" :style="{ width: percent + '%' }" />
          </view>
          <text class="see-task-card__progress-text">{{ progressText }}</text>
        </view>
      </view>
      <view
        v-if="isShowButton"
        class="see-task-card__button"
        :class="{ 'see-task-card__button--disabled': !canAct }"
        role="button"
        :aria-disabled="!canAct"
        :aria-label="resolvedButton"
        @tap.stop="handleAction"
      >
        <text class="see-task-card__button-text">{{ resolvedButton }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeTaskCard 任务卡片
 * @description 任务卡片：展示任务标题、说明、奖励文案与完成进度，支持待完成/进行中/可领取/已领取状态与操作按钮。
 * @tutorial https://www.seeuui.cn/components/task-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { SeeTaskCardEmits, SeeTaskCardExpose, SeeTaskCardProps, TaskCardStatus } from './type'

defineOptions({ name: 'SeeTaskCard' })

const props = withDefaults(defineProps<SeeTaskCardProps>(), {
  title: '',
  desc: '',
  rewardText: '',
  current: 0,
  target: 0,
  status: 'todo',
  buttonText: '',
  isShowButton: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeTaskCardEmits>()
const { t } = useI18n()

const STATUSES: TaskCardStatus[] = ['todo', 'doing', 'claimable', 'claimed']

const resolvedStatus = computed<TaskCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'todo'))

const toCount = (value: unknown) => {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.floor(n))
}

const currentCount = computed(() => toCount(props.current))
const targetCount = computed(() => toCount(props.target))

const percent = computed(() => {
  if (targetCount.value <= 0) return 0
  return Math.min(100, Math.round((currentCount.value / targetCount.value) * 100))
})

const progressText = computed(() => Math.min(currentCount.value, targetCount.value) + '/' + targetCount.value)

const resolvedButton = computed(() => {
  if (props.buttonText) return props.buttonText
  const map: Record<TaskCardStatus, string> = {
    todo: 'taskCard.go',
    doing: 'taskCard.continue',
    claimable: 'taskCard.claim',
    claimed: 'taskCard.claimed'
  }
  return t(map[resolvedStatus.value])
})

const canAct = computed(() => !props.isDisabled && resolvedStatus.value !== 'claimed')

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('taskCard.title'), props.title, props.rewardText].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleAction = () => {
  if (!canAct.value) return
  emit('onAction', resolvedStatus.value)
}

defineExpose<SeeTaskCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get current() {
    return currentCount.value
  },
  get percent() {
    return percent.value
  }
})
</script>

<style lang="scss" scoped>
.see-task-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-task-card--disabled {
  opacity: 0.55;
}

.see-task-card__main {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.see-task-card__content {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.see-task-card__title-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
}

.see-task-card__title {
  overflow: hidden;
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-task-card__reward {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #ff7d00;
  background: #fff7e8;
}

.see-task-card__desc {
  margin-top: 6rpx;
  font-size: 24rpx;
  color: #909399;
}

.see-task-card__progress {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 14rpx;
}

.see-task-card__track {
  overflow: hidden;
  flex: 1;
  height: 12rpx;
  border-radius: 999rpx;
  background: #f2f3f5;
}

.see-task-card__bar {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #6aa1ff, #165dff);
  transition: width 0.3s;
}

.see-task-card--claimable .see-task-card__bar {
  background: linear-gradient(90deg, #ffb65d, #ff7d00);
}

.see-task-card--claimed .see-task-card__bar {
  background: #c9cdd4;
}

.see-task-card__progress-text {
  flex-shrink: 0;
  font-size: 22rpx;
  color: #909399;
}

.see-task-card__button {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  min-width: 128rpx;
  padding: 10rpx 24rpx;
  border: 1rpx solid #165dff;
  border-radius: 999rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-task-card__button-text {
  font-size: 26rpx;
  color: #165dff;
}

.see-task-card--claimable .see-task-card__button {
  border-color: #ff7d00;
  background: #ff7d00;
}

.see-task-card--claimable .see-task-card__button-text {
  color: #fff;
}

.see-task-card__button--disabled {
  border-color: #e5e6eb;
  background: #f2f3f5;
}

.see-task-card__button--disabled .see-task-card__button-text {
  color: #c9cdd4;
}
</style>
