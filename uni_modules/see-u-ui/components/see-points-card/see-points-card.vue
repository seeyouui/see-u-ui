<template>
  <view
    class="see-points-card"
    :class="['see-points-card--' + resolvedStatus, { 'see-points-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-points-card__header">
      <text class="see-points-card__title">{{ resolvedTitle }}</text>
      <text class="see-points-card__status">{{ statusText }}</text>
    </view>
    <view class="see-points-card__balance">
      <text class="see-points-card__points">{{ pointsText }}</text>
      <text class="see-points-card__unit">{{ t('pointsCard.unit') }}</text>
    </view>
    <view v-if="levelText" class="see-points-card__row">
      <text class="see-points-card__label">{{ t('pointsCard.level') }}</text>
      <text class="see-points-card__value">{{ levelText }}</text>
    </view>
    <view v-if="expiringValue > 0" class="see-points-card__row">
      <text class="see-points-card__label">{{ t('pointsCard.expiring') }}</text>
      <text class="see-points-card__value see-points-card__value--warn">{{ expiringText }} {{ t('pointsCard.unit') }}</text>
    </view>
    <view v-if="expireText" class="see-points-card__expire">
      <text class="see-points-card__expire-text">{{ expireText }}</text>
    </view>
    <view v-if="showProgress" class="see-points-card__progress">
      <view class="see-points-card__track">
        <view class="see-points-card__bar" :style="{ width: percent + '%' }" />
      </view>
      <text class="see-points-card__progress-text">{{ progressText }}</text>
    </view>
    <view v-if="isShowDetail || isShowRedeem" class="see-points-card__footer">
      <view
        v-if="isShowDetail"
        class="see-points-card__button see-points-card__button--plain"
        :class="{ 'see-points-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-points-card__button-text">{{ resolvedDetail }}</text>
      </view>
      <view
        v-if="isShowRedeem"
        class="see-points-card__button see-points-card__button--primary"
        :class="{ 'see-points-card__button--disabled': !canRedeem }"
        role="button"
        :aria-disabled="!canRedeem"
        :aria-label="resolvedRedeem"
        @tap.stop="handleRedeem"
      >
        <text class="see-points-card__button-text">{{ resolvedRedeem }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeePointsCard 积分卡片
 * @description 积分卡片：展示可用积分、会员等级、即将过期积分与到期提示，支持升级进度、正常/已冻结/已过期状态，以及积分明细与兑换按钮。
 * @tutorial https://www.seeuui.cn/components/points-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { PointsCardStatus, SeePointsCardEmits, SeePointsCardExpose, SeePointsCardProps } from './type'

defineOptions({ name: 'SeePointsCard' })

const props = withDefaults(defineProps<SeePointsCardProps>(), {
  title: '',
  points: 0,
  levelText: '',
  expiringPoints: 0,
  expireText: '',
  nextLevelPoints: 0,
  status: 'active',
  redeemText: '',
  detailText: '',
  isShowRedeem: true,
  isShowDetail: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeePointsCardEmits>()
const { t } = useI18n()

const STATUSES: PointsCardStatus[] = ['active', 'frozen', 'expired']

const resolvedStatus = computed<PointsCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'active'))

const toCount = (value: unknown) => {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.floor(n))
}

const formatCount = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',')

const pointsValue = computed(() => toCount(props.points))
const expiringValue = computed(() => toCount(props.expiringPoints))
const nextLevelValue = computed(() => toCount(props.nextLevelPoints))

const pointsText = computed(() => formatCount(pointsValue.value))
const expiringText = computed(() => formatCount(expiringValue.value))

const resolvedTitle = computed(() => props.title || t('pointsCard.title'))

const statusText = computed(() => {
  const map: Record<PointsCardStatus, string> = {
    active: 'pointsCard.statusActive',
    frozen: 'pointsCard.statusFrozen',
    expired: 'pointsCard.statusExpired'
  }
  return t(map[resolvedStatus.value])
})

const showProgress = computed(() => nextLevelValue.value > 0)

const percent = computed(() => {
  if (!showProgress.value) return 0
  return Math.min(100, Math.floor((pointsValue.value / nextLevelValue.value) * 100))
})

const progressText = computed(() => {
  if (!showProgress.value) return ''
  const remaining = Math.max(0, nextLevelValue.value - pointsValue.value)
  if (remaining === 0) return t('pointsCard.reached')
  return t('pointsCard.nextLevel').replace('{count}', formatCount(remaining))
})

const resolvedRedeem = computed(() => props.redeemText || t('pointsCard.redeem'))
const resolvedDetail = computed(() => props.detailText || t('pointsCard.detail'))

const canRedeem = computed(() => !props.isDisabled && resolvedStatus.value === 'active')

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [resolvedTitle.value, pointsText.value, t('pointsCard.unit'), statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleRedeem = () => {
  if (!canRedeem.value) return
  emit('onRedeem', pointsValue.value)
}

const handleDetail = () => {
  if (props.isDisabled) return
  emit('onDetail')
}

defineExpose<SeePointsCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get points() {
    return pointsValue.value
  },
  get expiringPoints() {
    return expiringValue.value
  },
  get percent() {
    return percent.value
  }
})
</script>

<style lang="scss" scoped>
.see-points-card {
  padding: 28rpx;
  border-radius: 20rpx;
  background: linear-gradient(135deg, #fff7e8 0%, #fff 60%);
  box-sizing: border-box;
}

.see-points-card--disabled {
  opacity: 0.55;
}

.see-points-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-points-card__title {
  overflow: hidden;
  flex: 1;
  font-size: 28rpx;
  font-weight: 600;
  color: #1d2129;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-points-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #ff7d00;
  background: #fff7e8;
}

.see-points-card--frozen .see-points-card__status {
  color: #165dff;
  background: #e8f3ff;
}

.see-points-card--expired .see-points-card__status {
  color: #86909c;
  background: #f2f3f5;
}

.see-points-card__balance {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
  margin-top: 16rpx;
}

.see-points-card__points {
  font-size: 56rpx;
  font-weight: 700;
  color: #ff7d00;
}

.see-points-card--expired .see-points-card__points,
.see-points-card--frozen .see-points-card__points {
  color: #86909c;
}

.see-points-card__unit {
  font-size: 24rpx;
  color: #86909c;
}

.see-points-card__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 12rpx;
}

.see-points-card__label {
  flex-shrink: 0;
  font-size: 26rpx;
  color: #86909c;
}

.see-points-card__value {
  overflow: hidden;
  font-size: 26rpx;
  color: #4e5969;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-points-card__value--warn {
  color: #f53f3f;
}

.see-points-card__expire {
  margin-top: 8rpx;
}

.see-points-card__expire-text {
  font-size: 22rpx;
  color: #86909c;
}

.see-points-card__progress {
  margin-top: 16rpx;
}

.see-points-card__track {
  overflow: hidden;
  height: 12rpx;
  border-radius: 999rpx;
  background: #f2f3f5;
}

.see-points-card__bar {
  height: 100%;
  border-radius: 999rpx;
  background: #ff7d00;
}

.see-points-card__progress-text {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #86909c;
}

.see-points-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-points-card__button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 140rpx;
  padding: 10rpx 28rpx;
  border: 1rpx solid #ff7d00;
  border-radius: 999rpx;
  box-sizing: border-box;
}

.see-points-card__button--plain {
  background: #fff;
}

.see-points-card__button--plain .see-points-card__button-text {
  font-size: 26rpx;
  color: #ff7d00;
}

.see-points-card__button--primary {
  background: #ff7d00;
}

.see-points-card__button--primary .see-points-card__button-text {
  font-size: 26rpx;
  color: #fff;
}

.see-points-card__button--disabled {
  border-color: #e5e6eb;
  background: #f2f3f5;
}

.see-points-card__button--disabled .see-points-card__button-text {
  color: #c9cdd4;
}
</style>
