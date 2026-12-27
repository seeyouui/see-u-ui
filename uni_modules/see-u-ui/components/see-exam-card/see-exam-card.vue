<template>
  <view
    class="see-exam-card"
    :class="['see-exam-card--' + resolvedStatus, { 'see-exam-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-exam-card__header">
      <view class="see-exam-card__title-wrap">
        <text class="see-exam-card__title">{{ title }}</text>
        <text v-if="subject" class="see-exam-card__subject">{{ subject }}</text>
      </view>
      <text class="see-exam-card__status">{{ statusText }}</text>
    </view>
    <view v-if="examCode" class="see-exam-card__no-row">
      <text class="see-exam-card__no">{{ t('examCard.examCode') }} {{ examCode }}</text>
      <view v-if="canCopy" class="see-exam-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-exam-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="startTime || endTime" class="see-exam-card__meta-row see-exam-card__time-row">
      <view v-if="startTime" class="see-exam-card__start">
        <text class="see-exam-card__label">{{ t('examCard.startTime') }}</text>
        <text class="see-exam-card__meta-text">{{ startTime }}</text>
      </view>
      <view v-if="endTime" class="see-exam-card__end">
        <text class="see-exam-card__label">{{ t('examCard.endTime') }}</text>
        <text class="see-exam-card__meta-text">{{ endTime }}</text>
      </view>
    </view>
    <view v-if="durationText || questionCountText" class="see-exam-card__meta-row see-exam-card__info-row">
      <view v-if="durationText" class="see-exam-card__duration">
        <text class="see-exam-card__label">{{ t('examCard.duration') }}</text>
        <text class="see-exam-card__meta-text">{{ durationText }}</text>
      </view>
      <view v-if="questionCountText" class="see-exam-card__questions">
        <text class="see-exam-card__label">{{ t('examCard.questionCount') }}</text>
        <text class="see-exam-card__meta-text">{{ questionCountText }}</text>
      </view>
    </view>
    <view v-if="scoreText || passScoreText" class="see-exam-card__meta-row see-exam-card__score-row">
      <view v-if="scoreText" class="see-exam-card__score">
        <text class="see-exam-card__label">{{ t('examCard.score') }}</text>
        <text class="see-exam-card__score-text">{{ scoreText }}</text>
      </view>
      <view v-if="passScoreText" class="see-exam-card__pass-score">
        <text class="see-exam-card__label">{{ t('examCard.passScore') }}</text>
        <text class="see-exam-card__meta-text">{{ passScoreText }}</text>
      </view>
    </view>
    <view v-if="isShowActions" class="see-exam-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-exam-card__button"
        :class="[button.buttonClass, { 'see-exam-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-exam-card__button-text" :class="button.textClass">{{ button.label }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeExamCard 考试卡片
 * @description 考试卡片：展示考试标题、考试编号（可复制）、科目/分类、开始/结束时间与时长、题目数量、得分与及格分，支持未开始/进行中/阅卷中/已通过/未通过/缺考状态；进行中显示进入考试按钮，未开始显示查看详情与提醒按钮，已通过显示查看报告按钮，未通过显示查看报告与重新考试按钮，缺考显示查看详情与重新考试按钮，阅卷中显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/exam-card/
 */
import { computed } from 'vue'
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import { formatCardValue } from '../../utils/shared/card-values'
import type { SeeExamCardEmits, SeeExamCardExpose, SeeExamCardProps } from './type'

defineOptions({ name: 'SeeExamCard' })

const props = withDefaults(defineProps<SeeExamCardProps>(), {
  title: '',
  subject: '',
  examCode: '',
  startTime: '',
  endTime: '',
  duration: '',
  questionCount: '',
  score: '',
  passScore: '',
  status: 'upcoming',
  enterText: '',
  remindText: '',
  reportText: '',
  retakeText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeExamCardEmits>()
const card = useRecordCard(props, emit, 'examCard', ['upcoming', 'ongoing', 'grading', 'passed', 'failed', 'missed'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'examCode', () => t('examCard.copy'))

const formatCount = (v: unknown, key: string) => formatCardValue(v, (n) => t(key, { count: Math.floor(n) }))

const durationText = computed(() => formatCount(props.duration, 'examCard.durationValue'))

const questionCountText = computed(() => formatCount(props.questionCount, 'examCard.questionCountValue'))

const scoreText = computed(() => formatCardValue(props.score, String))

const passScoreText = computed(() => formatCardValue(props.passScore, String))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('examCard.title'), props.title, props.examCode, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    enter: (status) => emit('onEnter', status),
    remind: (status) => emit('onRemind', status),
    report: (status) => emit('onReport', status),
    retake: (status) => emit('onRetake', status),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status === 'ongoing') return [['enter', 'primary']]
    if (status === 'passed') return [['report', 'primary']]
    if (status === 'upcoming') return ['detail', ['remind', 'primary']]
    if (status === 'failed' || status === 'missed') return [status === 'failed' ? 'report' : 'detail', ['retake', 'primary']]
    return ['detail']
  }
)

defineExpose<SeeExamCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  enter: () => run('enter'),
  remind: () => run('remind'),
  report: () => run('report'),
  retake: () => run('retake'),
  detail: () => run('detail'),
  copy: handleCopy
})
</script>
<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-exam-card');

.see-exam-card__title-wrap {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
  flex: 1;
}

.see-exam-card__title {
  @include see-card-title($flex: false);
}

.see-exam-card__subject {
  @include see-card-badge;
}

@include see-card-statuses(
  '.see-exam-card',
  muted,
  (
    upcoming: warning,
    ongoing: primary,
    passed: success,
    failed: danger,
    missed: danger,
    grading: warning
  )
);

@include see-card-number('.see-exam-card');

.see-exam-card__meta-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 16rpx;
}

.see-exam-card__time-row {
  margin-top: 20rpx;
}

.see-exam-card__label {
  flex-shrink: 0;
  min-width: 96rpx;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-exam-card__meta-text {
  @include see-card-text;
}

.see-exam-card__time-row {
  justify-content: space-between;
}

.see-exam-card__start,
.see-exam-card__end {
  @include see-card-field;
}

.see-exam-card__end .see-exam-card__label {
  min-width: 0;
}

.see-exam-card__info-row,
.see-exam-card__score-row {
  justify-content: space-between;
}

.see-exam-card__duration,
.see-exam-card__questions,
.see-exam-card__score,
.see-exam-card__pass-score {
  @include see-card-field;
}

.see-exam-card__questions .see-exam-card__label,
.see-exam-card__pass-score .see-exam-card__label {
  min-width: 0;
}

.see-exam-card__score-text {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--see-primary, #165dff);
}

.see-exam-card--failed .see-exam-card__score-text,
.see-exam-card--missed .see-exam-card__score-text {
  color: var(--see-error, #f53f3f);
}

.see-exam-card--passed .see-exam-card__score-text {
  color: var(--see-success-dark, #00b42a);
}

@include see-card-actions('.see-exam-card', detail report);

@include see-card-button-states('.see-exam-card');
</style>
