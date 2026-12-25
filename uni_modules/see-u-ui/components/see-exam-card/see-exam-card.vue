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
    <view v-if="showActions" class="see-exam-card__footer">
      <view
        v-if="resolvedStatus === 'ongoing'"
        class="see-exam-card__button see-exam-card__button--primary"
        :class="{ 'see-exam-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedEnter"
        @tap.stop="handleEnter"
      >
        <text class="see-exam-card__button-text see-exam-card__button-text--primary">{{ resolvedEnter }}</text>
      </view>
      <view
        v-else-if="resolvedStatus === 'passed'"
        class="see-exam-card__button see-exam-card__button--primary"
        :class="{ 'see-exam-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedReport"
        @tap.stop="handleReport"
      >
        <text class="see-exam-card__button-text see-exam-card__button-text--primary">{{ resolvedReport }}</text>
      </view>
      <template v-else-if="resolvedStatus === 'upcoming'">
        <view
          class="see-exam-card__button see-exam-card__button--detail"
          :class="{ 'see-exam-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedDetail"
          @tap.stop="handleDetail"
        >
          <text class="see-exam-card__button-text see-exam-card__button-text--detail">{{ resolvedDetail }}</text>
        </view>
        <view
          class="see-exam-card__button see-exam-card__button--primary"
          :class="{ 'see-exam-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedRemind"
          @tap.stop="handleRemind"
        >
          <text class="see-exam-card__button-text see-exam-card__button-text--primary">{{ resolvedRemind }}</text>
        </view>
      </template>
      <template v-else-if="resolvedStatus === 'failed' || resolvedStatus === 'missed'">
        <view
          class="see-exam-card__button"
          :class="[
            resolvedStatus === 'failed' ? 'see-exam-card__button--report' : 'see-exam-card__button--detail',
            { 'see-exam-card__button--disabled': isDisabled }
          ]"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedStatus === 'failed' ? resolvedReport : resolvedDetail"
          @tap.stop="resolvedStatus === 'failed' ? handleReport() : handleDetail()"
        >
          <text
            class="see-exam-card__button-text"
            :class="resolvedStatus === 'failed' ? 'see-exam-card__button-text--report' : 'see-exam-card__button-text--detail'"
          >
            {{ resolvedStatus === 'failed' ? resolvedReport : resolvedDetail }}
          </text>
        </view>
        <view
          class="see-exam-card__button see-exam-card__button--primary"
          :class="{ 'see-exam-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedRetake"
          @tap.stop="handleRetake"
        >
          <text class="see-exam-card__button-text see-exam-card__button-text--primary">{{ resolvedRetake }}</text>
        </view>
      </template>
      <view
        v-else
        class="see-exam-card__button see-exam-card__button--detail"
        :class="{ 'see-exam-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-exam-card__button-text see-exam-card__button-text--detail">{{ resolvedDetail }}</text>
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
import { useI18n } from '../../locale'
import type { ExamCardStatus, SeeExamCardEmits, SeeExamCardExpose, SeeExamCardProps } from './type'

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
const { t } = useI18n()

const STATUSES: ExamCardStatus[] = ['upcoming', 'ongoing', 'grading', 'passed', 'failed', 'missed']

const resolvedStatus = computed<ExamCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'upcoming'))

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

const formatCount = (v: unknown, key: string) => {
  if (!isPresent(v)) return ''
  const num = parseNumber(v)
  if (num !== null) return num < 0 ? '' : t(key, { count: Math.floor(num) })
  return typeof v === 'string' ? v.trim() : ''
}

const formatScore = (v: unknown) => {
  if (!isPresent(v)) return ''
  const num = parseNumber(v)
  if (num !== null) return num < 0 ? '' : String(num)
  return typeof v === 'string' ? v.trim() : ''
}

const durationText = computed(() => formatCount(props.duration, 'examCard.durationValue'))

const questionCountText = computed(() => formatCount(props.questionCount, 'examCard.questionCountValue'))

const scoreText = computed(() => formatScore(props.score))

const passScoreText = computed(() => formatScore(props.passScore))

const statusText = computed(() => {
  const map: Record<ExamCardStatus, string> = {
    upcoming: 'examCard.statusUpcoming',
    ongoing: 'examCard.statusOngoing',
    grading: 'examCard.statusGrading',
    passed: 'examCard.statusPassed',
    failed: 'examCard.statusFailed',
    missed: 'examCard.statusMissed'
  }
  return t(map[resolvedStatus.value])
})

const resolvedEnter = computed(() => props.enterText || t('examCard.enter'))

const resolvedRemind = computed(() => props.remindText || t('examCard.remind'))

const resolvedReport = computed(() => props.reportText || t('examCard.report'))

const resolvedRetake = computed(() => props.retakeText || t('examCard.retake'))

const resolvedDetail = computed(() => props.detailText || t('examCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('examCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.examCode && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('examCard.title'), props.title, props.examCode, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleEnter = () => {
  if (props.isDisabled || resolvedStatus.value !== 'ongoing') return
  emit('onEnter', resolvedStatus.value)
}

const handleRemind = () => {
  if (props.isDisabled || resolvedStatus.value !== 'upcoming') return
  emit('onRemind', resolvedStatus.value)
}

const handleReport = () => {
  const s = resolvedStatus.value
  if (props.isDisabled || (s !== 'passed' && s !== 'failed')) return
  emit('onReport', s)
}

const handleRetake = () => {
  const s = resolvedStatus.value
  if (props.isDisabled || (s !== 'failed' && s !== 'missed')) return
  emit('onRetake', s)
}

const handleDetail = () => {
  const s = resolvedStatus.value
  if (props.isDisabled || (s !== 'upcoming' && s !== 'missed' && s !== 'grading')) return
  emit('onDetail', s)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const code = String(props.examCode)
  uni.setClipboardData({
    data: code,
    success: () => emit('onCopy', code)
  })
}

defineExpose<SeeExamCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  enter: handleEnter,
  remind: handleRemind,
  report: handleReport,
  retake: handleRetake,
  detail: handleDetail,
  copy: handleCopy
})
</script>
<style lang="scss" scoped>
.see-exam-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-exam-card--disabled {
  opacity: 0.55;
}

.see-exam-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-exam-card__title-wrap {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
  flex: 1;
}

.see-exam-card__title {
  overflow: hidden;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-exam-card__subject {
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

.see-exam-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-exam-card--upcoming .see-exam-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-exam-card--ongoing .see-exam-card__status {
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-exam-card--passed .see-exam-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-exam-card--failed .see-exam-card__status {
  color: var(--see-error-dark, #f53f3f);
  background: var(--see-error-light, #ffece8);
}

.see-exam-card--missed .see-exam-card__status {
  color: var(--see-error-dark, #f53f3f);
  background: var(--see-error-light, #ffece8);
}

.see-exam-card--grading .see-exam-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-exam-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-exam-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-exam-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-exam-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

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
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-exam-card__time-row {
  justify-content: space-between;
}

.see-exam-card__start,
.see-exam-card__end {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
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
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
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

.see-exam-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-exam-card__button {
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

.see-exam-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-exam-card__button--detail,
.see-exam-card__button--report {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-exam-card__button-text--detail,
.see-exam-card__button-text--report {
  color: var(--see-content-color, #4e5969);
}

.see-exam-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-exam-card__button-text--primary {
  color: #fff;
}

.see-exam-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-exam-card__button--disabled .see-exam-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
