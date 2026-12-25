<template>
  <view
    class="see-member-card"
    :class="['see-member-card--' + resolvedTheme, { 'see-member-card--disabled': isDisabled }]"
    role="button"
    :aria-label="resolvedAria"
    :aria-disabled="isDisabled ? 'true' : undefined"
    @tap="handleClick"
  >
    <view class="see-member-card__header">
      <text class="see-member-card__level">{{ resolvedLevel }}</text>
      <text v-if="expireText" class="see-member-card__expire">{{ expireText }}</text>
    </view>

    <text v-if="name" class="see-member-card__name">{{ name }}</text>

    <view class="see-member-card__points">
      <text class="see-member-card__points-value">{{ formattedPoints }}</text>
      <text class="see-member-card__points-label">{{ resolvedPointsLabel }}</text>
    </view>

    <view v-if="showGrowth" class="see-member-card__growth">
      <view class="see-member-card__track" aria-hidden="true">
        <view class="see-member-card__fill" :style="{ width: progress + '%' }" />
      </view>
      <text class="see-member-card__growth-text">{{ resolvedGrowthText }}</text>
    </view>

    <view v-if="isAction" class="see-member-card__action" role="button" :aria-label="resolvedAction" @tap.stop="handleAction">
      <text class="see-member-card__action-text">{{ resolvedAction }}</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeMemberCard 会员卡
 * @description 会员卡：展示会员等级、昵称或卡号、积分、成长值升级进度与有效期，支持操作按钮与三种主题。
 * @tutorial https://www.seeuui.cn/components/member-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { MemberCardTheme, SeeMemberCardEmits, SeeMemberCardExpose, SeeMemberCardProps } from './type'

defineOptions({ name: 'SeeMemberCard' })

const props = withDefaults(defineProps<SeeMemberCardProps>(), {
  level: '',
  name: '',
  points: 0,
  pointsLabel: '',
  growth: 0,
  nextGrowth: 0,
  growthText: '',
  expireText: '',
  isAction: true,
  actionText: '',
  theme: 'gold',
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeMemberCardEmits>()
const { t } = useI18n()

const THEMES: MemberCardTheme[] = ['gold', 'dark', 'primary']

const resolvedTheme = computed<MemberCardTheme>(() => (THEMES.includes(props.theme) ? props.theme : 'gold'))

const resolvedLevel = computed(() => props.level || t('memberCard.level'))
const resolvedPointsLabel = computed(() => props.pointsLabel || t('memberCard.points'))
const resolvedAction = computed(() => props.actionText || t('memberCard.action'))

const toNumber = (value: unknown) => {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

const formattedPoints = computed(() => {
  const n = toNumber(props.points)
  const sign = n < 0 ? '-' : ''
  const [int, dec] = String(Math.abs(n)).split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return sign + grouped + (dec ? '.' + dec : '')
})

const showGrowth = computed(() => toNumber(props.nextGrowth) > 0)

const progress = computed(() => {
  const next = toNumber(props.nextGrowth)
  if (!(next > 0)) return 0
  const ratio = (toNumber(props.growth) / next) * 100
  return Math.round(Math.min(100, Math.max(0, ratio)))
})

const resolvedGrowthText = computed(() => {
  if (props.growthText) return props.growthText
  return t('memberCard.growth') + ' ' + toNumber(props.growth) + '/' + toNumber(props.nextGrowth)
})

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [resolvedLevel.value, props.name, formattedPoints.value + ' ' + resolvedPointsLabel.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleAction = () => {
  if (props.isDisabled) return
  emit('onAction')
}

defineExpose<SeeMemberCardExpose>({
  get progress() {
    return progress.value
  },
  get formattedPoints() {
    return formattedPoints.value
  }
})
</script>

<style lang="scss" scoped>
.see-member-card {
  position: relative;
  padding: 32rpx 28rpx;
  border-radius: 20rpx;
  box-sizing: border-box;
  overflow: hidden;
}

.see-member-card--gold {
  background: linear-gradient(135deg, #f8e3b0 0%, #e2b96a 100%);
  color: #6b4a12;
}

.see-member-card--dark {
  background: linear-gradient(135deg, #3a3a3c 0%, #1c1c1e 100%);
  color: #f3d9a4;
}

.see-member-card--primary {
  background: linear-gradient(135deg, #6fb6ff 0%, var(--see-primary, #3c9cff) 100%);
  color: #fff;
}

.see-member-card--disabled {
  opacity: 0.55;
}

.see-member-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-member-card__level {
  font-size: 34rpx;
  font-weight: 700;
}

.see-member-card__expire {
  flex-shrink: 0;
  font-size: 22rpx;
  opacity: 0.8;
}

.see-member-card__name {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  opacity: 0.85;
}

.see-member-card__points {
  display: flex;
  align-items: baseline;
  gap: 10rpx;
  margin-top: 28rpx;
}

.see-member-card__points-value {
  font-size: 52rpx;
  font-weight: 700;
  line-height: 1;
}

.see-member-card__points-label {
  font-size: 22rpx;
}

.see-member-card__growth {
  margin-top: 24rpx;
}

.see-member-card__track {
  height: 10rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.45);
  overflow: hidden;
}

.see-member-card--dark .see-member-card__track {
  background: rgba(255, 255, 255, 0.18);
}

.see-member-card__fill {
  height: 100%;
  border-radius: 999rpx;
  background: currentColor;
}

.see-member-card__growth-text {
  display: block;
  margin-top: 10rpx;
  font-size: 22rpx;
  opacity: 0.85;
}

.see-member-card__action {
  position: absolute;
  right: 28rpx;
  bottom: 32rpx;
  padding: 8rpx 24rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.85);
}

.see-member-card--dark .see-member-card__action {
  background: #f3d9a4;
}

.see-member-card__action-text {
  font-size: 24rpx;
  color: #6b4a12;
}

.see-member-card--primary .see-member-card__action-text {
  color: var(--see-primary, #3c9cff);
}

.see-member-card--dark .see-member-card__action-text {
  color: #1c1c1e;
}
</style>
