<template>
  <view
    class="see-red-packet"
    :class="['see-red-packet--' + resolvedTheme, 'see-red-packet--' + resolvedStatus, { 'see-red-packet--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-red-packet__top">
      <text v-if="sender" class="see-red-packet__sender">{{ sender }}{{ t('redPacket.from') }}</text>
      <text class="see-red-packet__blessing">{{ resolvedBlessing }}</text>
    </view>

    <view class="see-red-packet__body">
      <view
        v-if="resolvedStatus === 'unopened'"
        class="see-red-packet__open"
        role="button"
        :aria-label="resolvedOpen"
        :aria-disabled="isDisabled ? 'true' : undefined"
        @tap.stop="handleOpen"
      >
        <text class="see-red-packet__open-text">{{ resolvedOpen }}</text>
      </view>
      <view v-else-if="resolvedStatus === 'opened'" class="see-red-packet__amount">
        <text class="see-red-packet__amount-value">{{ formattedAmount }}</text>
        <text class="see-red-packet__amount-label">{{ t('redPacket.received') }}</text>
      </view>
      <text v-else class="see-red-packet__status">{{ statusText }}</text>
    </view>

    <view v-if="expireText" class="see-red-packet__footer">
      <text v-if="expireText" class="see-red-packet__expire">{{ expireText }}</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeRedPacket 红包
 * @description 红包卡片：展示发送者、祝福语与金额，支持未拆/已领取/已过期/已抢完状态、开红包按钮及 red/gold 两种主题。
 * @tutorial https://www.seeuui.cn/components/red-packet/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { RedPacketStatus, RedPacketTheme, SeeRedPacketEmits, SeeRedPacketExpose, SeeRedPacketProps } from './type'

defineOptions({ name: 'SeeRedPacket' })

const props = withDefaults(defineProps<SeeRedPacketProps>(), {
  sender: '',
  blessing: '',
  amount: 0,
  currency: '¥',
  decimals: 2,
  status: 'unopened',
  openText: '',
  expireText: '',
  theme: 'red',
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeRedPacketEmits>()
const { t } = useI18n()

const STATUSES: RedPacketStatus[] = ['unopened', 'opened', 'expired', 'empty']
const THEMES: RedPacketTheme[] = ['red', 'gold']

const resolvedStatus = computed<RedPacketStatus>(() => (STATUSES.includes(props.status) ? props.status : 'unopened'))
const resolvedTheme = computed<RedPacketTheme>(() => (THEMES.includes(props.theme) ? props.theme : 'red'))
const resolvedBlessing = computed(() => props.blessing || t('redPacket.blessing'))
const resolvedOpen = computed(() => props.openText || t('redPacket.open'))
const statusText = computed(() => t('redPacket.' + resolvedStatus.value))

const formattedAmount = computed(() => {
  const digits = Math.min(4, Math.max(0, Math.floor(Number(props.decimals) || 0)))
  const n = Number(props.amount)
  const value = Number.isFinite(n) ? n : 0
  const sign = value < 0 ? '-' : ''
  const fixed = Math.abs(value).toFixed(digits)
  const [int, dec] = fixed.split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return sign + props.currency + grouped + (dec ? '.' + dec : '')
})

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  const parts = [props.sender, resolvedBlessing.value, statusText.value]
  if (resolvedStatus.value === 'opened') parts.push(formattedAmount.value)
  return parts.filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleOpen = () => {
  if (props.isDisabled || resolvedStatus.value !== 'unopened') return
  emit('onOpen')
}

defineExpose<SeeRedPacketExpose>({
  get status() {
    return resolvedStatus.value
  },
  get formattedAmount() {
    return formattedAmount.value
  }
})
</script>

<style lang="scss" scoped>
.see-red-packet {
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow: hidden;
  padding: 36rpx 28rpx 24rpx;
  border-radius: 24rpx;
  box-sizing: border-box;
  text-align: center;
  color: #ffe7b0;
}

.see-red-packet--red {
  background: linear-gradient(180deg, #f5544a 0%, #d92b2b 100%);
}

.see-red-packet--gold {
  background: linear-gradient(180deg, #f6c56b 0%, #d99a2b 100%);
  color: #7a3e00;
}

.see-red-packet--expired,
.see-red-packet--empty {
  background: linear-gradient(180deg, #c8c9cc 0%, #a8abb2 100%);
  color: #fff;
}

.see-red-packet--disabled {
  opacity: 0.55;
}

.see-red-packet__top {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.see-red-packet__sender {
  font-size: 24rpx;
  opacity: 0.9;
}

.see-red-packet__blessing {
  font-size: 34rpx;
  font-weight: 600;
}

.see-red-packet__body {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 150rpx;
  margin-top: 24rpx;
}

.see-red-packet__open {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 132rpx;
  height: 132rpx;
  border-radius: 50%;
  background: #f8d48a;
  box-shadow: 0 6rpx 16rpx rgba(0, 0, 0, 0.15);
}

.see-red-packet__open-text {
  font-size: 44rpx;
  font-weight: 700;
  color: #b8741a;
}

.see-red-packet__amount {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.see-red-packet__amount-value {
  font-size: 64rpx;
  font-weight: 700;
  line-height: 1.1;
}

.see-red-packet__amount-label {
  font-size: 24rpx;
  opacity: 0.9;
}

.see-red-packet__status {
  font-size: 36rpx;
  font-weight: 600;
}

.see-red-packet__footer {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  margin-top: 16rpx;
}

.see-red-packet__expire {
  font-size: 22rpx;
  opacity: 0.85;
}
</style>
