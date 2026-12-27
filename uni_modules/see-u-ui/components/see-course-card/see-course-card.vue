<template>
  <view
    class="see-course-card"
    :class="['see-course-card--' + resolvedStatus, { 'see-course-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-course-card__header">
      <text class="see-course-card__title">{{ title }}</text>
      <text class="see-course-card__status">{{ statusText }}</text>
    </view>
    <view v-if="courseCode" class="see-course-card__no-row">
      <text class="see-course-card__no">{{ t('courseCard.courseCode') }} {{ courseCode }}</text>
      <view v-if="canCopy" class="see-course-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-course-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="instructor || category" class="see-course-card__meta-row see-course-card__info">
      <view v-if="instructor" class="see-course-card__instructor">
        <text class="see-course-card__label">{{ t('courseCard.instructor') }}</text>
        <text class="see-course-card__meta-text">{{ instructor }}</text>
      </view>
      <text v-if="category" class="see-course-card__category">{{ category }}</text>
    </view>
    <view v-if="schedule" class="see-course-card__meta-row see-course-card__schedule">
      <text class="see-course-card__label">{{ t('courseCard.schedule') }}</text>
      <text class="see-course-card__meta-text">{{ schedule }}</text>
    </view>
    <view v-if="showProgress" class="see-course-card__progress">
      <view class="see-course-card__progress-head">
        <text class="see-course-card__label">{{ t('courseCard.progress') }}</text>
        <text class="see-course-card__lessons">{{ lessonsText }}</text>
        <text class="see-course-card__percent">{{ progressPercent }}%</text>
      </view>
      <view
        class="see-course-card__progress-bar"
        role="progressbar"
        :aria-label="t('courseCard.progress')"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="progressPercent"
      >
        <view class="see-course-card__progress-fill" :style="{ width: progressPercent + '%' }" />
      </view>
    </view>
    <view v-if="isShowActions" class="see-course-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-course-card__button"
        :class="[button.buttonClass, { 'see-course-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-course-card__button-text" :class="button.textClass">{{ button.label }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeCourseCard 课程卡片
 * @description 课程卡片：展示课程标题、课程编号（可复制）、讲师、分类/标签、课程安排/下次上课时间、已完成/总课时与学习进度百分比条，支持未开始/学习中/已完成/已过期状态；未开始显示开始学习按钮，学习中显示继续学习按钮，已完成显示复习与查看证书按钮，已过期显示查看详情与续费按钮。
 * @tutorial https://www.seeuui.cn/components/course-card/
 */
import { computed } from 'vue'
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import { parseNumber } from '../../utils/shared/card-values'
import type { SeeCourseCardEmits, SeeCourseCardExpose, SeeCourseCardProps } from './type'

defineOptions({ name: 'SeeCourseCard' })

const props = withDefaults(defineProps<SeeCourseCardProps>(), {
  title: '',
  courseCode: '',
  instructor: '',
  category: '',
  schedule: '',
  completedLessons: 0,
  totalLessons: '',
  status: 'notStarted',
  startText: '',
  continueText: '',
  reviewText: '',
  certificateText: '',
  renewText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowProgress: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeCourseCardEmits>()
const card = useRecordCard(props, emit, 'courseCard', ['notStarted', 'learning', 'completed', 'expired'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'courseCode', () => t('courseCard.copy'))

const totalValue = computed<number | null>(() => {
  const num = parseNumber(props.totalLessons)
  return num !== null && num > 0 ? num : null
})

const completedValue = computed(() => {
  const num = parseNumber(props.completedLessons)
  const done = num !== null && num > 0 ? num : 0
  return totalValue.value !== null ? Math.min(done, totalValue.value) : done
})

const progressPercent = computed(() => {
  if (totalValue.value === null) return 0
  return Math.round((completedValue.value / totalValue.value) * 100)
})

const showProgress = computed(() => props.isShowProgress && totalValue.value !== null)

const lessonsText = computed(() => completedValue.value + ' / ' + totalValue.value + ' ' + t('courseCard.lessonUnit'))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('courseCard.title'), props.title, props.courseCode, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    start: (status) => emit('onStart', status),
    continue: (status) => emit('onContinue', status),
    review: (status) => emit('onReview', status),
    certificate: (status) => emit('onCertificate', status),
    renew: (status) => emit('onRenew', status),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status === 'notStarted') return [['start', 'primary']]
    if (status === 'learning') return [['continue', 'primary']]
    if (status === 'completed') return ['review', ['certificate', 'primary']]
    return ['detail', ['renew', 'primary']]
  }
)

defineExpose<SeeCourseCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get progress() {
    return progressPercent.value
  },
  start: () => run('start'),
  continue: () => run('continue'),
  review: () => run('review'),
  certificate: () => run('certificate'),
  renew: () => run('renew'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-course-card', $title: title);

@include see-card-statuses(
  '.see-course-card',
  muted,
  (
    learning: primary,
    completed: success,
    expired: warning
  )
);

@include see-card-number('.see-course-card');

@include see-card-meta-rows('.see-course-card', 16rpx) {
  .see-course-card__info {
    margin-top: 20rpx;
  }

  .see-course-card__instructor {
    @include see-card-field;
  }
}

.see-course-card__category {
  overflow: hidden;
  flex-shrink: 0;
  max-width: 50%;
  padding: 2rpx 12rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-course-card__progress {
  margin-top: 20rpx;
}

.see-course-card__progress-head {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.see-course-card__lessons {
  flex: 1;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-align: right;
}

.see-course-card__percent {
  flex-shrink: 0;
  min-width: 72rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: var(--see-primary, #165dff);
  text-align: right;
}

.see-course-card__progress-bar {
  overflow: hidden;
  height: 12rpx;
  margin-top: 10rpx;
  border-radius: 999rpx;
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-course-card__progress-fill {
  height: 100%;
  border-radius: 999rpx;
  background: var(--see-primary, #165dff);
}

.see-course-card--completed .see-course-card__progress-fill {
  background: var(--see-success, #00b42a);
}

.see-course-card--completed .see-course-card__percent {
  color: var(--see-success-dark, #00b42a);
}

.see-course-card--expired .see-course-card__progress-fill {
  background: var(--see-border-three-color, #c9cdd4);
}

.see-course-card--expired .see-course-card__percent {
  color: var(--see-tips-color, #86909c);
}

@include see-card-actions('.see-course-card', review detail);

@include see-card-button-states('.see-course-card');
</style>
