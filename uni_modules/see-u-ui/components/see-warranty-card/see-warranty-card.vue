<template>
  <view
    class="see-warranty-card"
    :class="['see-warranty-card--' + resolvedStatus, { 'see-warranty-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-warranty-card__header">
      <image v-if="image" class="see-warranty-card__image" :src="image" mode="aspectFill" />
      <view class="see-warranty-card__info">
        <view class="see-warranty-card__title-row">
          <text class="see-warranty-card__name">{{ name }}</text>
          <text class="see-warranty-card__status">{{ statusText }}</text>
        </view>
        <view v-if="warrantyNo" class="see-warranty-card__no-row">
          <text class="see-warranty-card__no">{{ t('warrantyCard.warrantyNo') }} {{ warrantyNo }}</text>
          <view v-if="canCopy" class="see-warranty-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
            <text class="see-warranty-card__copy-text">{{ resolvedCopy }}</text>
          </view>
        </view>
        <text v-if="coverage" class="see-warranty-card__coverage">{{ coverage }}</text>
      </view>
    </view>
    <view v-if="startDate || endDate" class="see-warranty-card__period">
      <view class="see-warranty-card__date">
        <text class="see-warranty-card__label">{{ t('warrantyCard.start') }}</text>
        <text class="see-warranty-card__date-text">{{ startDate }}</text>
      </view>
      <view class="see-warranty-card__date see-warranty-card__date--end">
        <text class="see-warranty-card__label">{{ t('warrantyCard.end') }}</text>
        <text class="see-warranty-card__date-text">{{ endDate }}</text>
      </view>
    </view>
    <view v-if="totalValue > 0" class="see-warranty-card__progress">
      <view class="see-warranty-card__track">
        <view class="see-warranty-card__bar" :style="{ width: percentValue + '%' }" />
      </view>
      <text class="see-warranty-card__remaining">{{ remainingText }}</text>
    </view>
    <view v-if="isShowButton" class="see-warranty-card__footer">
      <view
        class="see-warranty-card__button"
        :class="{ 'see-warranty-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedButton"
        @tap.stop="handleAction"
      >
        <text class="see-warranty-card__button-text">{{ resolvedButton }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeWarrantyCard 保修卡
 * @description 保修卡：展示商品图片、名称、保修单号（可复制）、保修起止日期、剩余天数、保修进度与保障范围，支持保障中/即将到期/已过期/售后中状态与操作按钮。
 * @tutorial https://www.seeuui.cn/components/warranty-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { WarrantyCardStatus, SeeWarrantyCardEmits, SeeWarrantyCardExpose, SeeWarrantyCardProps } from './type'

defineOptions({ name: 'SeeWarrantyCard' })

const props = withDefaults(defineProps<SeeWarrantyCardProps>(), {
  name: '',
  image: '',
  warrantyNo: '',
  startDate: '',
  endDate: '',
  remainingDays: 0,
  totalDays: 0,
  coverage: '',
  status: 'active',
  buttonText: '',
  copyText: '',
  isCopyable: true,
  isShowButton: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeWarrantyCardEmits>()
const { t } = useI18n()

const STATUSES: WarrantyCardStatus[] = ['active', 'expiring', 'expired', 'claimed']

const resolvedStatus = computed<WarrantyCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'active'))

const toCount = (value: unknown) => {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.floor(n))
}

const totalValue = computed(() => toCount(props.totalDays))

const remainingValue = computed(() => {
  const value = toCount(props.remainingDays)
  return totalValue.value > 0 ? Math.min(value, totalValue.value) : value
})

const percentValue = computed(() => {
  if (totalValue.value <= 0) return 0
  const used = totalValue.value - remainingValue.value
  return Math.min(100, Math.max(0, Math.round((used / totalValue.value) * 100)))
})

const remainingText = computed(() => t('warrantyCard.remaining').replace('{count}', String(remainingValue.value)))

const statusText = computed(() => {
  const map: Record<WarrantyCardStatus, string> = {
    active: 'warrantyCard.statusActive',
    expiring: 'warrantyCard.statusExpiring',
    expired: 'warrantyCard.statusExpired',
    claimed: 'warrantyCard.statusClaimed'
  }
  return t(map[resolvedStatus.value])
})

const resolvedButton = computed(() => {
  if (props.buttonText) return props.buttonText
  const map: Record<WarrantyCardStatus, string> = {
    active: 'warrantyCard.service',
    expiring: 'warrantyCard.renew',
    expired: 'warrantyCard.rebuy',
    claimed: 'warrantyCard.progress'
  }
  return t(map[resolvedStatus.value])
})

const resolvedCopy = computed(() => props.copyText || t('warrantyCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.warrantyNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('warrantyCard.title'), props.name, props.warrantyNo, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleAction = () => {
  if (props.isDisabled) return
  emit('onAction', resolvedStatus.value)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const no = String(props.warrantyNo)
  uni.setClipboardData({
    data: no,
    success: () => emit('onCopy', no)
  })
}

defineExpose<SeeWarrantyCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get remainingDays() {
    return remainingValue.value
  },
  get percent() {
    return percentValue.value
  },
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-warranty-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-warranty-card--disabled {
  opacity: 0.55;
}

.see-warranty-card__header {
  display: flex;
  gap: 20rpx;
}

.see-warranty-card__image {
  flex-shrink: 0;
  width: 128rpx;
  height: 128rpx;
  border-radius: 12rpx;
  background: #f2f3f5;
}

.see-warranty-card__info {
  display: flex;
  overflow: hidden;
  flex: 1;
  flex-direction: column;
  gap: 8rpx;
}

.see-warranty-card__title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-warranty-card__name {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: #1d2129;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-warranty-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: #00b42a;
  background: #e8ffea;
}

.see-warranty-card--expiring .see-warranty-card__status {
  color: #ff7d00;
  background: #fff7e8;
}

.see-warranty-card--claimed .see-warranty-card__status {
  color: #165dff;
  background: #e8f3ff;
}

.see-warranty-card--expired .see-warranty-card__status {
  color: #86909c;
  background: #f2f3f5;
}

.see-warranty-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.see-warranty-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: #4e5969;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-warranty-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid #c9cdd4;
  border-radius: 6rpx;
}

.see-warranty-card__copy-text {
  font-size: 20rpx;
  color: #4e5969;
}

.see-warranty-card__coverage {
  overflow: hidden;
  font-size: 24rpx;
  color: #86909c;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-warranty-card__period {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: #f7f8fa;
}

.see-warranty-card__date {
  display: flex;
  flex-direction: column;
}

.see-warranty-card__date--end {
  align-items: flex-end;
}

.see-warranty-card__label {
  font-size: 22rpx;
  color: #86909c;
}

.see-warranty-card__date-text {
  margin-top: 4rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #1d2129;
}

.see-warranty-card__progress {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-warranty-card__track {
  overflow: hidden;
  flex: 1;
  height: 12rpx;
  border-radius: 999rpx;
  background: #f2f3f5;
}

.see-warranty-card__bar {
  height: 100%;
  border-radius: 999rpx;
  background: #00b42a;
}

.see-warranty-card--expiring .see-warranty-card__bar {
  background: #ff7d00;
}

.see-warranty-card--expired .see-warranty-card__bar {
  background: #c9cdd4;
}

.see-warranty-card--claimed .see-warranty-card__bar {
  background: #165dff;
}

.see-warranty-card__remaining {
  flex-shrink: 0;
  font-size: 24rpx;
  color: #4e5969;
}

.see-warranty-card__footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}

.see-warranty-card__button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 140rpx;
  padding: 10rpx 28rpx;
  border: 1rpx solid #165dff;
  border-radius: 999rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-warranty-card__button-text {
  font-size: 26rpx;
  color: #165dff;
}

.see-warranty-card--expiring .see-warranty-card__button {
  border-color: #ff7d00;
  background: #ff7d00;
}

.see-warranty-card--expiring .see-warranty-card__button-text {
  color: #fff;
}

.see-warranty-card__button--disabled {
  border-color: #e5e6eb;
  background: #f2f3f5;
}

.see-warranty-card__button--disabled .see-warranty-card__button-text {
  color: #c9cdd4;
}
</style>
