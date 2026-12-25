<template>
  <view
    class="see-gift-card"
    :class="[
      'see-gift-card--' + resolvedTheme,
      {
        'see-gift-card--inactive': resolvedStatus !== 'available',
        'see-gift-card--disabled': isDisabled
      }
    ]"
    role="button"
    :aria-label="resolvedAria"
    :aria-disabled="isDisabled ? 'true' : undefined"
    @tap="handleClick"
  >
    <view class="see-gift-card__header">
      <text class="see-gift-card__title">{{ resolvedTitle }}</text>
      <text class="see-gift-card__status">{{ statusLabel }}</text>
    </view>

    <view class="see-gift-card__balance">
      <text class="see-gift-card__balance-label">{{ t('giftCard.balance') }}</text>
      <text class="see-gift-card__balance-value">{{ formattedBalance }}</text>
    </view>

    <view class="see-gift-card__footer">
      <view class="see-gift-card__meta">
        <text v-if="displayCardNo" class="see-gift-card__no">{{ displayCardNo }}</text>
        <text v-if="faceValueText" class="see-gift-card__face">{{ t('giftCard.faceValue') }} {{ faceValueText }}</text>
        <text v-if="expireText" class="see-gift-card__expire">{{ expireText }}</text>
      </view>
      <view v-if="showUse" class="see-gift-card__use" role="button" :aria-label="resolvedUse" @tap.stop="handleUse">
        <text class="see-gift-card__use-text">{{ resolvedUse }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeGiftCard 礼品卡
 * @description 礼品卡：展示名称、卡号、余额、面值、有效期与状态，支持使用按钮与三种主题。
 * @tutorial https://www.seeuui.cn/components/gift-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { GiftCardStatus, GiftCardTheme, SeeGiftCardEmits, SeeGiftCardExpose, SeeGiftCardProps } from './type'

defineOptions({ name: 'SeeGiftCard' })

const props = withDefaults(defineProps<SeeGiftCardProps>(), {
  title: '',
  cardNo: '',
  isMasked: true,
  balance: 0,
  faceValue: 0,
  currency: '¥',
  decimals: 2,
  expireText: '',
  status: 'available',
  statusText: '',
  isUsable: true,
  useText: '',
  theme: 'red',
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeGiftCardEmits>()
const { t } = useI18n()

const STATUS_KEYS: Record<GiftCardStatus, string> = {
  available: 'giftCard.status.available',
  used: 'giftCard.status.used',
  expired: 'giftCard.status.expired'
}

const THEMES: GiftCardTheme[] = ['red', 'blue', 'dark']

const resolvedStatus = computed<GiftCardStatus>(() => (props.status in STATUS_KEYS ? props.status : 'available'))
const resolvedTheme = computed<GiftCardTheme>(() => (THEMES.includes(props.theme) ? props.theme : 'red'))

const resolvedTitle = computed(() => props.title || t('giftCard.title'))
const statusLabel = computed(() => props.statusText || t(STATUS_KEYS[resolvedStatus.value]))
const resolvedUse = computed(() => props.useText || t('giftCard.use'))

const toNumber = (value: unknown) => {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

const formatMoney = (value: unknown) => {
  const digits = Math.min(4, Math.max(0, Math.floor(toNumber(props.decimals))))
  const n = toNumber(value)
  const sign = n < 0 ? '-' : ''
  const fixed = Math.abs(n).toFixed(digits)
  const [int, dec] = fixed.split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return sign + props.currency + grouped + (dec ? '.' + dec : '')
}

const formattedBalance = computed(() => formatMoney(props.balance))

const faceValueText = computed(() => (toNumber(props.faceValue) > 0 ? formatMoney(props.faceValue) : ''))

const groupFour = (value: string) => value.replace(/(.{4})(?=.)/g, '$1 ')

const displayCardNo = computed(() => {
  const raw = String(props.cardNo ?? '').replace(/\s/g, '')
  if (!raw) return ''
  if (!props.isMasked || raw.length <= 8) return groupFour(raw)
  const head = raw.slice(0, 4)
  const tail = raw.slice(-4)
  const middle = groupFour(raw.slice(4, -4).replace(/./g, '*'))
  return head + ' ' + middle + ' ' + tail
})

const showUse = computed(() => props.isUsable && resolvedStatus.value === 'available')

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [resolvedTitle.value, formattedBalance.value, statusLabel.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleUse = () => {
  if (props.isDisabled) return
  emit('onUse')
}

defineExpose<SeeGiftCardExpose>({
  get displayCardNo() {
    return displayCardNo.value
  },
  get formattedBalance() {
    return formattedBalance.value
  },
  get statusLabel() {
    return statusLabel.value
  }
})
</script>

<style lang="scss" scoped>
.see-gift-card {
  padding: 28rpx;
  border-radius: 20rpx;
  box-sizing: border-box;
  color: #fff;
}

.see-gift-card--red {
  background: linear-gradient(135deg, #ff7a6b 0%, #ee4d3d 100%);
}

.see-gift-card--blue {
  background: linear-gradient(135deg, #6fb6ff 0%, #3c7cff 100%);
}

.see-gift-card--dark {
  background: linear-gradient(135deg, #3a3a3c 0%, #1c1c1e 100%);
  color: #f3d9a4;
}

.see-gift-card--inactive {
  filter: grayscale(0.8);
  opacity: 0.8;
}

.see-gift-card--disabled {
  opacity: 0.55;
}

.see-gift-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-gift-card__title {
  font-size: 30rpx;
  font-weight: 600;
}

.see-gift-card__status {
  flex-shrink: 0;
  padding: 2rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.22);
  font-size: 22rpx;
}

.see-gift-card__balance {
  display: flex;
  align-items: baseline;
  gap: 12rpx;
  margin-top: 28rpx;
}

.see-gift-card__balance-label {
  font-size: 22rpx;
  opacity: 0.85;
}

.see-gift-card__balance-value {
  font-size: 52rpx;
  font-weight: 700;
  line-height: 1;
}

.see-gift-card__footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 28rpx;
}

.see-gift-card__meta {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}

.see-gift-card__no {
  font-size: 26rpx;
  letter-spacing: 2rpx;
}

.see-gift-card__face,
.see-gift-card__expire {
  font-size: 22rpx;
  opacity: 0.85;
}

.see-gift-card__use {
  flex-shrink: 0;
  padding: 8rpx 26rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.9);
}

.see-gift-card__use-text {
  font-size: 24rpx;
  color: #ee4d3d;
}

.see-gift-card--blue .see-gift-card__use-text {
  color: #3c7cff;
}

.see-gift-card--dark .see-gift-card__use {
  background: #f3d9a4;
}

.see-gift-card--dark .see-gift-card__use-text {
  color: #1c1c1e;
}
</style>
