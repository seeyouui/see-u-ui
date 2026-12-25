<template>
  <view
    class="see-wallet"
    :class="['see-wallet--' + resolvedTheme, { 'see-wallet--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-wallet__header">
      <text class="see-wallet__title">{{ resolvedTitle }}</text>
      <view v-if="isHideable" class="see-wallet__eye" role="button" :aria-label="eyeLabel" @tap.stop="toggleHidden">
        <text class="see-wallet__eye-text">{{ eyeLabel }}</text>
      </view>
    </view>

    <view class="see-wallet__balance">
      <text class="see-wallet__balance-label">{{ t('wallet.balance') }}</text>
      <text class="see-wallet__balance-value">{{ displayBalance }}</text>
    </view>

    <view v-if="showStats" class="see-wallet__stats">
      <view v-if="hasFrozen" class="see-wallet__stat">
        <text class="see-wallet__stat-label">{{ t('wallet.frozen') }}</text>
        <text class="see-wallet__stat-value">{{ displayFrozen }}</text>
      </view>
      <view v-if="hasPoints" class="see-wallet__stat">
        <text class="see-wallet__stat-label">{{ t('wallet.points') }}</text>
        <text class="see-wallet__stat-value">{{ displayPoints }}</text>
      </view>
    </view>

    <view v-if="showActions" class="see-wallet__actions">
      <view
        v-if="isRechargeable"
        class="see-wallet__action see-wallet__action--recharge"
        role="button"
        :aria-label="resolvedRecharge"
        :aria-disabled="isDisabled ? 'true' : undefined"
        @tap.stop="handleRecharge"
      >
        <text class="see-wallet__action-text">{{ resolvedRecharge }}</text>
      </view>
      <view
        v-if="isWithdrawable"
        class="see-wallet__action see-wallet__action--withdraw"
        role="button"
        :aria-label="resolvedWithdraw"
        :aria-disabled="isDisabled ? 'true' : undefined"
        @tap.stop="handleWithdraw"
      >
        <text class="see-wallet__action-text">{{ resolvedWithdraw }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeWallet 钱包
 * @description 钱包卡片：展示余额、冻结金额与积分，支持隐藏金额、充值与提现按钮及两种主题。
 * @tutorial https://www.seeuui.cn/components/wallet/
 */
import { computed, ref, watch } from 'vue'
import { useI18n } from '../../locale'
import type { SeeWalletEmits, SeeWalletExpose, SeeWalletProps, WalletTheme } from './type'

defineOptions({ name: 'SeeWallet' })

const props = withDefaults(defineProps<SeeWalletProps>(), {
  title: '',
  balance: 0,
  frozen: undefined,
  points: undefined,
  currency: '¥',
  decimals: 2,
  isHidden: false,
  isHideable: true,
  isRechargeable: true,
  isWithdrawable: true,
  rechargeText: '',
  withdrawText: '',
  theme: 'primary',
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeWalletEmits>()
const { t } = useI18n()

const THEMES: WalletTheme[] = ['primary', 'dark']
const MASK = '****'

const resolvedTheme = computed<WalletTheme>(() => (THEMES.includes(props.theme) ? props.theme : 'primary'))
const resolvedTitle = computed(() => props.title || t('wallet.title'))
const resolvedRecharge = computed(() => props.rechargeText || t('wallet.recharge'))
const resolvedWithdraw = computed(() => props.withdrawText || t('wallet.withdraw'))

const hidden = ref(!!props.isHidden)
watch(
  () => props.isHidden,
  (value) => {
    hidden.value = !!value
  }
)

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

const isSet = (value: unknown) => value !== undefined && value !== null && value !== ''

const formattedBalance = computed(() => formatMoney(props.balance))
const hasFrozen = computed(() => isSet(props.frozen))
const hasPoints = computed(() => isSet(props.points))
const showStats = computed(() => hasFrozen.value || hasPoints.value)

const displayBalance = computed(() => (hidden.value ? MASK : formattedBalance.value))
const displayFrozen = computed(() => (hidden.value ? MASK : formatMoney(props.frozen)))
const displayPoints = computed(() => {
  if (hidden.value) return MASK
  return String(Math.max(0, Math.floor(toNumber(props.points)))).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
})

const showActions = computed(() => props.isRechargeable || props.isWithdrawable)
const eyeLabel = computed(() => (hidden.value ? t('wallet.show') : t('wallet.hide')))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [resolvedTitle.value, displayBalance.value].filter(Boolean).join(' ')
})

const toggleHidden = () => {
  if (props.isDisabled) return
  hidden.value = !hidden.value
  emit('onToggleHidden', hidden.value)
}

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleRecharge = () => {
  if (props.isDisabled) return
  emit('onRecharge')
}

const handleWithdraw = () => {
  if (props.isDisabled) return
  emit('onWithdraw')
}

defineExpose<SeeWalletExpose>({
  get formattedBalance() {
    return formattedBalance.value
  },
  get isHidden() {
    return hidden.value
  },
  toggleHidden
})
</script>

<style lang="scss" scoped>
.see-wallet {
  padding: 28rpx;
  border-radius: 20rpx;
  box-sizing: border-box;
  color: #fff;
}

.see-wallet--primary {
  background: linear-gradient(135deg, #6fb6ff 0%, #3c7cff 100%);
}

.see-wallet--dark {
  background: linear-gradient(135deg, #3a3a3c 0%, #1c1c1e 100%);
  color: #f3d9a4;
}

.see-wallet--disabled {
  opacity: 0.55;
}

.see-wallet__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-wallet__title {
  font-size: 28rpx;
  font-weight: 600;
}

.see-wallet__eye {
  flex-shrink: 0;
  padding: 2rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.2);
}

.see-wallet__eye-text {
  font-size: 22rpx;
}

.see-wallet__balance {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-top: 24rpx;
}

.see-wallet__balance-label {
  font-size: 22rpx;
  opacity: 0.85;
}

.see-wallet__balance-value {
  font-size: 56rpx;
  font-weight: 700;
  line-height: 1.1;
}

.see-wallet__stats {
  display: flex;
  gap: 40rpx;
  margin-top: 20rpx;
}

.see-wallet__stat {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
}

.see-wallet__stat-label {
  font-size: 22rpx;
  opacity: 0.85;
}

.see-wallet__stat-value {
  font-size: 26rpx;
  font-weight: 600;
}

.see-wallet__actions {
  display: flex;
  gap: 16rpx;
  margin-top: 28rpx;
}

.see-wallet__action {
  flex: 1;
  padding: 12rpx 0;
  border-radius: 999rpx;
  text-align: center;
  background: rgba(255, 255, 255, 0.92);
}

.see-wallet__action-text {
  font-size: 26rpx;
  color: #3c7cff;
}

.see-wallet__action--withdraw {
  background: rgba(255, 255, 255, 0.2);
}

.see-wallet__action--withdraw .see-wallet__action-text {
  color: #fff;
}

.see-wallet--dark .see-wallet__action--recharge {
  background: #f3d9a4;
}

.see-wallet--dark .see-wallet__action--recharge .see-wallet__action-text {
  color: #1c1c1e;
}

.see-wallet--dark .see-wallet__action--withdraw .see-wallet__action-text {
  color: #f3d9a4;
}
</style>
