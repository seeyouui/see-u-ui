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
    <view v-if="showActions" class="see-course-card__footer">
      <view
        v-if="resolvedStatus === 'notStarted'"
        class="see-course-card__button see-course-card__button--primary"
        :class="{ 'see-course-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedStart"
        @tap.stop="handleStart"
      >
        <text class="see-course-card__button-text see-course-card__button-text--primary">{{ resolvedStart }}</text>
      </view>
      <view
        v-else-if="resolvedStatus === 'learning'"
        class="see-course-card__button see-course-card__button--primary"
        :class="{ 'see-course-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedContinue"
        @tap.stop="handleContinue"
      >
        <text class="see-course-card__button-text see-course-card__button-text--primary">{{ resolvedContinue }}</text>
      </view>
      <template v-else-if="resolvedStatus === 'completed'">
        <view
          class="see-course-card__button see-course-card__button--review"
          :class="{ 'see-course-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedReview"
          @tap.stop="handleReview"
        >
          <text class="see-course-card__button-text see-course-card__button-text--review">{{ resolvedReview }}</text>
        </view>
        <view
          class="see-course-card__button see-course-card__button--primary"
          :class="{ 'see-course-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedCertificate"
          @tap.stop="handleCertificate"
        >
          <text class="see-course-card__button-text see-course-card__button-text--primary">{{ resolvedCertificate }}</text>
        </view>
      </template>
      <template v-else>
        <view
          class="see-course-card__button see-course-card__button--detail"
          :class="{ 'see-course-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedDetail"
          @tap.stop="handleDetail"
        >
          <text class="see-course-card__button-text see-course-card__button-text--detail">{{ resolvedDetail }}</text>
        </view>
        <view
          class="see-course-card__button see-course-card__button--primary"
          :class="{ 'see-course-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedRenew"
          @tap.stop="handleRenew"
        >
          <text class="see-course-card__button-text see-course-card__button-text--primary">{{ resolvedRenew }}</text>
        </view>
      </template>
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
import { useI18n } from '../../locale'
import type { CourseCardStatus, SeeCourseCardEmits, SeeCourseCardExpose, SeeCourseCardProps } from './type'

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
const { t } = useI18n()

const STATUSES: CourseCardStatus[] = ['notStarted', 'learning', 'completed', 'expired']

const resolvedStatus = computed<CourseCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'notStarted'))

const showActions = computed(() => props.isShowActions)

const parseNumber = (v: unknown): number | null => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  if (typeof v !== 'string') return null
  const text = v.trim()
  if (!text) return null
  const num = Number(text)
  return Number.isFinite(num) ? num : null
}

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

const statusText = computed(() => {
  const map: Record<CourseCardStatus, string> = {
    notStarted: 'courseCard.statusNotStarted',
    learning: 'courseCard.statusLearning',
    completed: 'courseCard.statusCompleted',
    expired: 'courseCard.statusExpired'
  }
  return t(map[resolvedStatus.value])
})

const resolvedStart = computed(() => props.startText || t('courseCard.start'))

const resolvedContinue = computed(() => props.continueText || t('courseCard.continue'))

const resolvedReview = computed(() => props.reviewText || t('courseCard.review'))

const resolvedCertificate = computed(() => props.certificateText || t('courseCard.certificate'))

const resolvedRenew = computed(() => props.renewText || t('courseCard.renew'))

const resolvedDetail = computed(() => props.detailText || t('courseCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('courseCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.courseCode && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('courseCard.title'), props.title, props.courseCode, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleStart = () => {
  if (props.isDisabled || resolvedStatus.value !== 'notStarted') return
  emit('onStart', resolvedStatus.value)
}

const handleContinue = () => {
  if (props.isDisabled || resolvedStatus.value !== 'learning') return
  emit('onContinue', resolvedStatus.value)
}

const handleReview = () => {
  if (props.isDisabled || resolvedStatus.value !== 'completed') return
  emit('onReview', resolvedStatus.value)
}

const handleCertificate = () => {
  if (props.isDisabled || resolvedStatus.value !== 'completed') return
  emit('onCertificate', resolvedStatus.value)
}

const handleRenew = () => {
  if (props.isDisabled || resolvedStatus.value !== 'expired') return
  emit('onRenew', resolvedStatus.value)
}

const handleDetail = () => {
  if (props.isDisabled || resolvedStatus.value !== 'expired') return
  emit('onDetail', resolvedStatus.value)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const code = String(props.courseCode)
  uni.setClipboardData({
    data: code,
    success: () => emit('onCopy', code)
  })
}

defineExpose<SeeCourseCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get progress() {
    return progressPercent.value
  },
  start: handleStart,
  continue: handleContinue,
  review: handleReview,
  certificate: handleCertificate,
  renew: handleRenew,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-course-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-course-card--disabled {
  opacity: 0.55;
}

.see-course-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-course-card__title {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-course-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-course-card--learning .see-course-card__status {
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-course-card--completed .see-course-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-course-card--expired .see-course-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-course-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-course-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-course-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-course-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

.see-course-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 16rpx;
}

.see-course-card__info {
  margin-top: 20rpx;
}

.see-course-card__instructor {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
}

.see-course-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-course-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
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

.see-course-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-course-card__button {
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

.see-course-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-course-card__button--review,
.see-course-card__button--detail {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-course-card__button-text--review,
.see-course-card__button-text--detail {
  color: var(--see-content-color, #4e5969);
}

.see-course-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-course-card__button-text--primary {
  color: #fff;
}

.see-course-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-course-card__button--disabled .see-course-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
