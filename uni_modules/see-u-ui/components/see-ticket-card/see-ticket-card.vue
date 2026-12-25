<template>
  <view
    class="see-ticket-card"
    :class="['see-ticket-card--' + resolvedTheme, 'see-ticket-card--' + resolvedStatus, { 'see-ticket-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-ticket-card__main">
      <view class="see-ticket-card__header">
        <text class="see-ticket-card__title">{{ title }}</text>
        <text class="see-ticket-card__status">{{ statusText }}</text>
      </view>
      <text v-if="subtitle" class="see-ticket-card__subtitle">{{ subtitle }}</text>

      <view v-if="hasInfo" class="see-ticket-card__info">
        <view v-if="time" class="see-ticket-card__row">
          <text class="see-ticket-card__label">{{ t('ticketCard.time') }}</text>
          <text class="see-ticket-card__value">{{ time }}</text>
        </view>
        <view v-if="venue" class="see-ticket-card__row">
          <text class="see-ticket-card__label">{{ t('ticketCard.venue') }}</text>
          <text class="see-ticket-card__value">{{ venue }}</text>
        </view>
        <view v-if="seat" class="see-ticket-card__row">
          <text class="see-ticket-card__label">{{ t('ticketCard.seat') }}</text>
          <text class="see-ticket-card__value">{{ seat }}</text>
        </view>
      </view>
    </view>

    <view class="see-ticket-card__divider">
      <view class="see-ticket-card__notch see-ticket-card__notch--left" />
      <view class="see-ticket-card__line" />
      <view class="see-ticket-card__notch see-ticket-card__notch--right" />
    </view>

    <view class="see-ticket-card__stub">
      <view v-if="code" class="see-ticket-card__code">
        <text class="see-ticket-card__label">{{ t('ticketCard.code') }}</text>
        <text class="see-ticket-card__code-value">{{ formattedCode }}</text>
        <view
          v-if="isCopyable"
          class="see-ticket-card__copy"
          role="button"
          :aria-label="t('ticketCard.copy')"
          :aria-disabled="isDisabled ? 'true' : undefined"
          @tap.stop="handleCopy"
        >
          <text class="see-ticket-card__copy-text">{{ t('ticketCard.copy') }}</text>
        </view>
      </view>
      <view
        v-if="showAction"
        class="see-ticket-card__action"
        role="button"
        :aria-label="resolvedAction"
        :aria-disabled="isDisabled ? 'true' : undefined"
        @tap.stop="handleAction"
      >
        <text class="see-ticket-card__action-text">{{ resolvedAction }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeTicketCard 票券卡片
 * @description 票券卡片：展示标题、场次、时间、地点、座位与分组票券码，支持未使用/已使用/已过期/已退款状态、复制票券码、使用按钮及三种主题。
 * @tutorial https://www.seeuui.cn/components/ticket-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { SeeTicketCardEmits, SeeTicketCardExpose, SeeTicketCardProps, TicketCardStatus, TicketCardTheme } from './type'

defineOptions({ name: 'SeeTicketCard' })

const props = withDefaults(defineProps<SeeTicketCardProps>(), {
  title: '',
  subtitle: '',
  time: '',
  venue: '',
  seat: '',
  code: '',
  status: 'unused',
  isActionable: true,
  actionText: '',
  isCopyable: true,
  theme: 'primary',
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeTicketCardEmits>()
const { t } = useI18n()

const STATUSES: TicketCardStatus[] = ['unused', 'used', 'expired', 'refunded']
const THEMES: TicketCardTheme[] = ['primary', 'orange', 'dark']

const resolvedStatus = computed<TicketCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'unused'))
const resolvedTheme = computed<TicketCardTheme>(() => (THEMES.includes(props.theme) ? props.theme : 'primary'))
const statusText = computed(() => t('ticketCard.' + resolvedStatus.value))
const resolvedAction = computed(() => props.actionText || t('ticketCard.use'))

const formattedCode = computed(() => {
  const raw = String(props.code ?? '').replace(/\s+/g, '')
  return raw.replace(/(.{4})(?=.)/g, '$1 ')
})

const hasInfo = computed(() => !!(props.time || props.venue || props.seat))
const showAction = computed(() => props.isActionable && resolvedStatus.value === 'unused')

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [props.title, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleAction = () => {
  if (props.isDisabled) return
  emit('onAction')
}

const handleCopy = () => {
  if (props.isDisabled || !props.code) return
  const data = String(props.code)
  uni.setClipboardData({
    data,
    success: () => emit('onCopy', data)
  })
}

defineExpose<SeeTicketCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get formattedCode() {
    return formattedCode.value
  },
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-ticket-card {
  position: relative;
  overflow: hidden;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
  color: #303133;
}

.see-ticket-card--disabled {
  opacity: 0.55;
}

.see-ticket-card__main {
  padding: 28rpx 28rpx 20rpx;
}

.see-ticket-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-ticket-card__title {
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
}

.see-ticket-card__status {
  flex-shrink: 0;
  padding: 2rpx 14rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  color: #fff;
  background: #3c7cff;
}

.see-ticket-card--orange .see-ticket-card__status {
  background: #ff7a1a;
}

.see-ticket-card--dark .see-ticket-card__status {
  background: #1c1c1e;
}

.see-ticket-card--used .see-ticket-card__status,
.see-ticket-card--expired .see-ticket-card__status,
.see-ticket-card--refunded .see-ticket-card__status {
  background: #c0c4cc;
}

.see-ticket-card--used,
.see-ticket-card--expired,
.see-ticket-card--refunded {
  color: #909399;
}

.see-ticket-card__subtitle {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #909399;
}

.see-ticket-card__info {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-top: 20rpx;
}

.see-ticket-card__row {
  display: flex;
  align-items: baseline;
  gap: 16rpx;
}

.see-ticket-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: #909399;
}

.see-ticket-card__value {
  font-size: 26rpx;
}

.see-ticket-card__divider {
  position: relative;
  display: flex;
  align-items: center;
  height: 32rpx;
}

.see-ticket-card__notch {
  position: absolute;
  top: 0;
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  background: var(--see-bg-color-secondary, #f7f8fa);
}

.see-ticket-card__notch--left {
  left: -16rpx;
}

.see-ticket-card__notch--right {
  right: -16rpx;
}

.see-ticket-card__line {
  flex: 1;
  margin: 0 28rpx;
  border-top: 2rpx dashed #e4e7ed;
}

.see-ticket-card__stub {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 16rpx 28rpx 28rpx;
}

.see-ticket-card__code {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
}

.see-ticket-card__code-value {
  font-size: 30rpx;
  font-weight: 600;
  letter-spacing: 2rpx;
}

.see-ticket-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid #dcdfe6;
  border-radius: 8rpx;
}

.see-ticket-card__copy-text {
  font-size: 22rpx;
  color: #606266;
}

.see-ticket-card__action {
  flex-shrink: 0;
  margin-left: auto;
  padding: 10rpx 28rpx;
  border-radius: 999rpx;
  background: #3c7cff;
}

.see-ticket-card--orange .see-ticket-card__action {
  background: #ff7a1a;
}

.see-ticket-card--dark .see-ticket-card__action {
  background: #1c1c1e;
}

.see-ticket-card__action-text {
  font-size: 26rpx;
  color: #fff;
}
</style>
