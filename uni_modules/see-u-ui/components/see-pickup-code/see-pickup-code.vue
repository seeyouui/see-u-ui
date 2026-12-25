<template>
  <view class="see-pickup-code" :class="'see-pickup-code--' + status" role="group" :aria-label="resolvedAria" @tap="handleClick">
    <view class="see-pickup-code__header">
      <text class="see-pickup-code__title">{{ resolvedTitle }}</text>
      <text class="see-pickup-code__status" :class="'see-pickup-code__status--' + status">{{ statusLabel }}</text>
    </view>

    <view class="see-pickup-code__code-row">
      <text class="see-pickup-code__code" :class="{ 'see-pickup-code__code--muted': status !== 'pending' }">{{ formattedCode || '-' }}</text>
      <text
        v-if="isCopyable && code && status === 'pending'"
        class="see-pickup-code__copy"
        role="button"
        :aria-label="t('pickupCode.copyAria')"
        @tap.stop="handleCopy"
      >
        {{ t('pickupCode.copy') }}
      </text>
    </view>

    <view v-if="storeName || address || expireText" class="see-pickup-code__meta">
      <text v-if="storeName" class="see-pickup-code__store">{{ storeName }}</text>
      <text v-if="address" class="see-pickup-code__address">{{ address }}</text>
      <text v-if="expireText" class="see-pickup-code__expire">{{ expireText }}</text>
    </view>

    <text class="see-pickup-code__tip">{{ resolvedTip }}</text>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeePickupCode 取货码
 * @description 到店自提取货码卡片：分组展示取货码并支持复制，显示状态、自提点、地址、有效期与提示。
 * @tutorial https://www.seeuui.cn/components/pickup-code/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { PickupCodeStatus, SeePickupCodeEmits, SeePickupCodeExpose, SeePickupCodeProps } from './type'

defineOptions({ name: 'SeePickupCode' })

const props = withDefaults(defineProps<SeePickupCodeProps>(), {
  code: '',
  groupSize: 4,
  title: '',
  status: 'pending',
  statusText: '',
  storeName: '',
  address: '',
  expireText: '',
  tip: '',
  isCopyable: true,
  ariaLabel: ''
})

const emit = defineEmits<SeePickupCodeEmits>()
const { t } = useI18n()

const STATUS_KEYS: Record<PickupCodeStatus, string> = {
  pending: 'pickupCode.status.pending',
  used: 'pickupCode.status.used',
  expired: 'pickupCode.status.expired'
}

const resolvedTitle = computed(() => props.title || t('pickupCode.title'))

const statusLabel = computed(() => props.statusText || t(STATUS_KEYS[props.status] || STATUS_KEYS.pending))

const formattedCode = computed(() => {
  const raw = String(props.code ?? '').replace(/\s/g, '')
  const size = Math.floor(props.groupSize)
  if (!raw || !(size > 0)) return raw
  const groups: string[] = []
  for (let i = 0; i < raw.length; i += size) groups.push(raw.slice(i, i + size))
  return groups.join(' ')
})

const resolvedTip = computed(() => props.tip || t('pickupCode.tip'))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [resolvedTitle.value, formattedCode.value, statusLabel.value].filter(Boolean).join(' ')
})

const handleClick = () => emit('onClick')

const handleCopy = () => {
  if (!props.code) return
  uni.setClipboardData({
    data: String(props.code),
    success: () => emit('onCopy', String(props.code))
  })
}

defineExpose<SeePickupCodeExpose>({
  get formattedCode() {
    return formattedCode.value
  },
  get statusLabel() {
    return statusLabel.value
  },
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-pickup-code {
  padding: 28rpx 24rpx;
  border-radius: 16rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-pickup-code__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-pickup-code__title {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--see-text-color, #323233);
}

.see-pickup-code__status {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-primary, #3c9cff);
}

.see-pickup-code__status--used,
.see-pickup-code__status--expired {
  color: var(--see-tips-color, #969799);
}

.see-pickup-code__code-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20rpx;
  margin-top: 24rpx;
}

.see-pickup-code__code {
  font-size: 64rpx;
  font-weight: 700;
  letter-spacing: 6rpx;
  color: var(--see-text-color, #323233);
}

.see-pickup-code__code--muted {
  color: var(--see-tips-color, #969799);
  text-decoration: line-through;
}

.see-pickup-code__copy {
  padding: 4rpx 16rpx;
  border: 1px solid var(--see-border-color, #dcdee0);
  border-radius: 999rpx;
  font-size: 22rpx;
  color: var(--see-text-color, #323233);
}

.see-pickup-code__meta {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  margin-top: 24rpx;
  padding-top: 20rpx;
  border-top: 1px solid var(--see-border-color, #ebedf0);
}

.see-pickup-code__store {
  font-size: 28rpx;
  color: var(--see-text-color, #323233);
}

.see-pickup-code__address,
.see-pickup-code__expire {
  font-size: 24rpx;
  color: var(--see-tips-color, #969799);
}

.see-pickup-code__tip {
  display: block;
  margin-top: 16rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #969799);
}
</style>
