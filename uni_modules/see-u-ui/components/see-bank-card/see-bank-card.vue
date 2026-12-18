<template>
  <view
    class="see-bank-card"
    :class="{
      'see-bank-card--selected': isSelected,
      'see-bank-card--disabled': isDisabled
    }"
    :style="cardStyle"
    role="button"
    :aria-label="resolvedAria"
    :aria-disabled="isDisabled ? 'true' : undefined"
    :aria-pressed="isSelected ? 'true' : 'false'"
    @tap="handleClick"
  >
    <view class="see-bank-card__header">
      <text class="see-bank-card__bank">{{ bankName || t('bankCard.unnamed') }}</text>
      <text v-if="typeLabel" class="see-bank-card__type">{{ typeLabel }}</text>
    </view>
    <text class="see-bank-card__number">{{ displayNumber }}</text>
    <view v-if="holderName" class="see-bank-card__footer">
      <text class="see-bank-card__holder-label">{{ t('bankCard.holder') }}</text>
      <text class="see-bank-card__holder">{{ holderName }}</text>
    </view>
    <view v-if="isSelected" class="see-bank-card__check" aria-hidden="true">✓</view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeBankCard 银行卡
 * @description 银行卡展示卡片：银行名、卡类型、掩码/完整卡号与持卡人，适用于支付方式选择。
 * @tutorial https://www.seeuui.cn/components/bank-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { SeeBankCardEmits, SeeBankCardExpose, SeeBankCardProps } from './type'

defineOptions({ name: 'SeeBankCard' })

const props = withDefaults(defineProps<SeeBankCardProps>(), {
  bankName: '',
  cardNumber: '',
  cardType: '',
  holderName: '',
  isMasked: true,
  isSelected: false,
  isDisabled: false,
  background: '',
  ariaLabel: ''
})

const emit = defineEmits<SeeBankCardEmits>()
const { t } = useI18n()

const digitsOnly = (value: string) => value.replace(/\D/g, '')

const groupDigits = (digits: string) => digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim()

const maskDigits = (digits: string) => {
  if (digits.length <= 8) return groupDigits(digits)
  const head = digits.slice(0, 4)
  const tail = digits.slice(-4)
  const middle = '*'.repeat(Math.max(digits.length - 8, 0))
  return groupDigits(head + middle + tail).replace(/\*/g, '*')
}

const displayNumber = computed(() => {
  const digits = digitsOnly(props.cardNumber)
  if (!digits) return t('bankCard.emptyNumber')
  return props.isMasked ? maskDigits(digits) : groupDigits(digits)
})

const typeLabel = computed(() => {
  if (props.cardType === 'debit') return t('bankCard.type.debit')
  if (props.cardType === 'credit') return t('bankCard.type.credit')
  if (props.cardType === 'savings') return t('bankCard.type.savings')
  return ''
})

const cardStyle = computed(() => {
  if (!props.background) return undefined
  return { background: props.background }
})

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [props.bankName, typeLabel.value, displayNumber.value, props.holderName].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

defineExpose<SeeBankCardExpose>({
  get displayNumber() {
    return displayNumber.value
  }
})
</script>

<style lang="scss" scoped>
.see-bank-card {
  position: relative;
  padding: 28rpx 32rpx;
  border-radius: 20rpx;
  background: linear-gradient(135deg, #3c9cff 0%, #2b6cb0 100%);
  color: #fff;
  box-sizing: border-box;
  overflow: hidden;
}

.see-bank-card--selected {
  box-shadow: 0 0 0 4rpx rgba(60, 156, 255, 0.55);
}

.see-bank-card--disabled {
  opacity: 0.55;
}

.see-bank-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 28rpx;
}

.see-bank-card__bank {
  font-size: 30rpx;
  font-weight: 600;
  line-height: 1.3;
}

.see-bank-card__type {
  flex-shrink: 0;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  line-height: 1.4;
  background: rgba(255, 255, 255, 0.22);
}

.see-bank-card__number {
  display: block;
  font-size: 36rpx;
  letter-spacing: 2rpx;
  font-variant-numeric: tabular-nums;
  line-height: 1.4;
}

.see-bank-card__footer {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 24rpx;
}

.see-bank-card__holder-label {
  font-size: 22rpx;
  opacity: 0.8;
}

.see-bank-card__holder {
  font-size: 26rpx;
  font-weight: 500;
}

.see-bank-card__check {
  position: absolute;
  right: 20rpx;
  bottom: 16rpx;
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.95);
  color: #2b6cb0;
  font-size: 24rpx;
  line-height: 40rpx;
  text-align: center;
  font-weight: 700;
}
</style>
