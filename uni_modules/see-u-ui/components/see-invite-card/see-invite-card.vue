<template>
  <view
    class="see-invite-card"
    :class="['see-invite-card--' + resolvedStatus, { 'see-invite-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-invite-card__header">
      <view class="see-invite-card__heading">
        <text class="see-invite-card__title">{{ resolvedTitle }}</text>
        <text v-if="desc" class="see-invite-card__desc">{{ desc }}</text>
      </view>
      <text class="see-invite-card__status">{{ statusText }}</text>
    </view>

    <view v-if="rewardText" class="see-invite-card__reward">
      <text class="see-invite-card__reward-text">{{ rewardText }}</text>
    </view>

    <view class="see-invite-card__code-row">
      <view class="see-invite-card__code-box">
        <text class="see-invite-card__code-label">{{ t('inviteCard.code') }}</text>
        <text class="see-invite-card__code">{{ inviteCode || '-' }}</text>
      </view>
      <view v-if="canCopy" class="see-invite-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-invite-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>

    <view class="see-invite-card__stats">
      <view class="see-invite-card__stat">
        <text class="see-invite-card__stat-value">{{ invitedCount }}</text>
        <text class="see-invite-card__stat-label">{{ t('inviteCard.invited') }}</text>
      </view>
      <view class="see-invite-card__divider" />
      <view class="see-invite-card__stat">
        <text class="see-invite-card__stat-value">{{ rewardValue }}</text>
        <text class="see-invite-card__stat-label">{{ t('inviteCard.reward') }}</text>
      </view>
    </view>

    <view v-if="targetCount > 0" class="see-invite-card__progress">
      <view class="see-invite-card__track" role="progressbar" :aria-valuenow="percent" :aria-valuemin="0" :aria-valuemax="100">
        <view class="see-invite-card__bar" :style="{ width: percent + '%' }" />
      </view>
      <text class="see-invite-card__progress-text">{{ progressText }}</text>
    </view>

    <view v-if="canInvite" class="see-invite-card__footer">
      <view class="see-invite-card__button" role="button" :aria-label="resolvedInvite" @tap.stop="handleInvite">
        <text class="see-invite-card__button-text">{{ resolvedInvite }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeInviteCard 邀请卡片
 * @description 邀请好友卡片：展示标题、说明、邀请码（可复制）、奖励说明、已邀请人数、累计奖励与目标进度，支持进行中/已完成/已结束状态与立即邀请按钮。
 * @tutorial https://www.seeuui.cn/components/invite-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { InviteCardStatus, SeeInviteCardEmits, SeeInviteCardExpose, SeeInviteCardProps } from './type'

defineOptions({ name: 'SeeInviteCard' })

const props = withDefaults(defineProps<SeeInviteCardProps>(), {
  title: '',
  desc: '',
  inviteCode: '',
  rewardText: '',
  invited: 0,
  reward: 0,
  target: 0,
  status: 'active',
  statusText: '',
  copyText: '',
  inviteText: '',
  isCopyable: true,
  isShowInvite: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeInviteCardEmits>()
const { t } = useI18n()

const STATUSES: InviteCardStatus[] = ['active', 'completed', 'expired']

const resolvedStatus = computed<InviteCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'active'))

const toCount = (value: unknown) => {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.floor(n))
}

const toAmount = (value: unknown) => {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.round(n * 100) / 100)
}

const invitedCount = computed(() => toCount(props.invited))
const targetCount = computed(() => toCount(props.target))
const rewardValue = computed(() => toAmount(props.reward))

const percent = computed(() => {
  if (targetCount.value <= 0) return 0
  return Math.min(100, Math.round((invitedCount.value / targetCount.value) * 100))
})

const progressText = computed(() =>
  t('inviteCard.progress').replace('{n}', String(invitedCount.value)).replace('{target}', String(targetCount.value))
)

const resolvedTitle = computed(() => props.title || t('inviteCard.title'))

const statusText = computed(() => {
  if (props.statusText) return props.statusText
  const map: Record<InviteCardStatus, string> = {
    active: 'inviteCard.active',
    completed: 'inviteCard.completed',
    expired: 'inviteCard.expired'
  }
  return t(map[resolvedStatus.value])
})

const isActive = computed(() => resolvedStatus.value === 'active' && !props.isDisabled)
const canCopy = computed(() => props.isCopyable && !!props.inviteCode && isActive.value)
const canInvite = computed(() => props.isShowInvite && isActive.value)

const resolvedCopy = computed(() => props.copyText || t('inviteCard.copy'))
const resolvedInvite = computed(() => props.inviteText || t('inviteCard.invite'))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [resolvedTitle.value, props.inviteCode, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleCopy = () => {
  if (!canCopy.value) return
  const code = String(props.inviteCode)
  uni.setClipboardData({
    data: code,
    success: () => emit('onCopy', code)
  })
}

const handleInvite = () => {
  if (!canInvite.value) return
  emit('onInvite')
}

defineExpose<SeeInviteCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get invited() {
    return invitedCount.value
  },
  get percent() {
    return percent.value
  },
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-invite-card {
  padding: 28rpx 24rpx;
  border-radius: 20rpx;
  background: linear-gradient(135deg, #fff7e8 0%, #fff 60%);
  box-sizing: border-box;
}

.see-invite-card--disabled {
  opacity: 0.55;
}

.see-invite-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
}

.see-invite-card__heading {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.see-invite-card__title {
  overflow: hidden;
  font-size: 32rpx;
  font-weight: 600;
  color: #303133;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-invite-card__desc {
  margin-top: 6rpx;
  font-size: 24rpx;
  color: #606266;
}

.see-invite-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #d46b08;
  background: #fff1d6;
}

.see-invite-card--completed .see-invite-card__status {
  color: #00b42a;
  background: #e8ffea;
}

.see-invite-card--expired .see-invite-card__status {
  color: #909399;
  background: #f2f3f5;
}

.see-invite-card__reward {
  margin-top: 16rpx;
}

.see-invite-card__reward-text {
  font-size: 26rpx;
  font-weight: 600;
  color: #f53f3f;
}

.see-invite-card__code-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 20rpx;
  padding: 16rpx 20rpx;
  border: 1rpx dashed #ffcf8b;
  border-radius: 14rpx;
  background: #fff;
}

.see-invite-card__code-box {
  display: flex;
  flex: 1;
  align-items: baseline;
  gap: 12rpx;
  min-width: 0;
}

.see-invite-card__code-label {
  flex-shrink: 0;
  font-size: 22rpx;
  color: #909399;
}

.see-invite-card__code {
  overflow: hidden;
  font-size: 34rpx;
  font-weight: 700;
  letter-spacing: 2rpx;
  color: #303133;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-invite-card__copy {
  flex-shrink: 0;
  padding: 6rpx 20rpx;
  border: 1rpx solid #ff9a2e;
  border-radius: 999rpx;
}

.see-invite-card__copy-text {
  font-size: 24rpx;
  color: #d46b08;
}

.see-invite-card__stats {
  display: flex;
  align-items: center;
  justify-content: space-around;
  margin-top: 20rpx;
  padding: 16rpx 0;
  border-radius: 16rpx;
  background: rgb(255 255 255 / 70%);
}

.see-invite-card__stat {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.see-invite-card__stat-value {
  font-size: 36rpx;
  font-weight: 600;
  color: #303133;
}

.see-invite-card__stat-label {
  margin-top: 4rpx;
  font-size: 22rpx;
  color: #909399;
}

.see-invite-card__divider {
  width: 1rpx;
  height: 48rpx;
  background: #f0e2cc;
}

.see-invite-card__progress {
  margin-top: 18rpx;
}

.see-invite-card__track {
  overflow: hidden;
  height: 12rpx;
  border-radius: 999rpx;
  background: #f5e6cf;
}

.see-invite-card__bar {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #ffb65d, #ff7d00);
  transition: width 0.3s;
}

.see-invite-card__progress-text {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #909399;
  text-align: right;
}

.see-invite-card__footer {
  margin-top: 22rpx;
}

.see-invite-card__button {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16rpx 0;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #ff9a2e, #ff6a00);
}

.see-invite-card__button-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #fff;
}
</style>
