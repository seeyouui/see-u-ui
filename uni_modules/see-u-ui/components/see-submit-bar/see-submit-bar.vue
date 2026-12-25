<template>
  <view
    class="see-submit-bar"
    :class="{ 'see-submit-bar--fixed': isFixed, 'see-submit-bar--safe': isSafeArea }"
    :style="rootStyle"
    role="region"
    :aria-label="resolvedAriaLabel"
  >
    <view v-if="tip || $slots.tip" class="see-submit-bar__tip">
      <slot name="tip">
        <text class="see-submit-bar__tip-text">{{ tip }}</text>
      </slot>
    </view>
    <view class="see-submit-bar__bar">
      <view class="see-submit-bar__left">
        <slot name="default">
          <text class="see-submit-bar__label">{{ displayLabel }}</text>
          <text class="see-submit-bar__currency">{{ displayCurrency }}</text>
          <text class="see-submit-bar__price">{{ integerPart }}</text>
          <text v-if="normalizedDecimalLength > 0" class="see-submit-bar__decimal">.{{ decimalPart }}</text>
          <text v-if="suffixLabel" class="see-submit-bar__suffix">{{ suffixLabel }}</text>
        </slot>
      </view>
      <view class="see-submit-bar__right">
        <slot name="button">
          <see-button
            :title="displayButtonText"
            :type="buttonType"
            size="default"
            :is-disabled="isDisabled"
            :loading="isLoading"
            @click="handleSubmit"
          />
        </slot>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeSubmitBar 提交订单栏
 * @description 订单结算页底部栏：合计金额、提示与提交按钮
 * @tutorial https://www.seeuui.cn/components/submit-bar/
 */
import { computed } from 'vue'
import SeeButton from '../see-button/see-button.vue'
import type { SeeSubmitBarProps, SeeSubmitBarEmits } from './type'

defineOptions({ name: 'SeeSubmitBar' })

const props = withDefaults(defineProps<SeeSubmitBarProps>(), {
  price: 0,
  decimalLength: 2,
  currency: '¥',
  label: '合计：',
  suffixLabel: '',
  buttonText: '提交订单',
  buttonType: 'primary',
  isDisabled: false,
  isLoading: false,
  tip: '',
  isSafeArea: true,
  isFixed: true,
  zIndex: 100,
  ariaLabel: ''
})

const emit = defineEmits<SeeSubmitBarEmits>()

const rootStyle = computed(() => ({
  zIndex: String(props.zIndex)
}))

const resolvedAriaLabel = computed(() => props.ariaLabel || '提交订单栏')

/** 金额：非有限数或负数按 0 处理 */
const normalizedPrice = computed(() => {
  const raw = props.price as unknown
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : 0
  return Number.isFinite(n) && n > 0 ? n : 0
})

/** 小数位数：负数或 -Infinity 按 0 处理，NaN、Infinity 或非数字回退为 2，小数向下取整，最大 100（toFixed 上限） */
const normalizedDecimalLength = computed(() => {
  const raw = props.decimalLength as unknown
  if (raw === null || raw === undefined) return 2
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : NaN
  if (n < 0) return 0
  if (!Number.isFinite(n)) return 2
  return Math.min(100, Math.floor(n))
})

const normalized = computed(() => {
  const fixed = normalizedPrice.value.toFixed(normalizedDecimalLength.value)
  const [integerPart, decimalPart = ''] = fixed.split('.')
  return { integerPart, decimalPart }
})

/** 文案展示值：null / undefined 回退为默认值 */
const textOr = (v: unknown, fallback: string) => {
  if (v === null || v === undefined) return fallback
  return typeof v === 'string' ? v : String(v)
}
const displayLabel = computed(() => textOr(props.label, '合计：'))
const displayCurrency = computed(() => textOr(props.currency, '¥'))
const displayButtonText = computed(() => textOr(props.buttonText, '提交订单'))

const integerPart = computed(() => normalized.value.integerPart)
const decimalPart = computed(() => normalized.value.decimalPart)

const handleSubmit = () => {
  if (props.isDisabled || props.isLoading) return
  emit('onSubmit')
}
</script>

<style lang="scss" scoped>
.see-submit-bar {
  width: 100%;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-bottom-bar-shadow, 0 -4rpx 16rpx rgba(0, 0, 0, 0.06));
}

.see-submit-bar--fixed {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
}

.see-submit-bar--safe {
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}

.see-submit-bar__tip {
  padding: 16rpx 24rpx;
  background: var(--see-warning-light, #fff6e8);
}

.see-submit-bar__tip-text {
  font-size: 24rpx;
  color: var(--see-warning-dark, #f0a233);
  line-height: 1.4;
}

.see-submit-bar__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 100rpx;
  padding: 16rpx 24rpx;
  box-sizing: border-box;
}

.see-submit-bar__left {
  display: flex;
  align-items: baseline;
  flex: 1;
  min-width: 0;
  padding-right: 16rpx;
}

.see-submit-bar__label {
  font-size: 28rpx;
  color: var(--see-text-color, #323233);
}

.see-submit-bar__currency {
  font-size: 28rpx;
  color: var(--see-error, #f56c6c);
  margin-left: 4rpx;
}

.see-submit-bar__price {
  font-size: 40rpx;
  font-weight: 600;
  color: var(--see-error, #f56c6c);
  line-height: 1;
}

.see-submit-bar__decimal {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--see-error, #f56c6c);
}

.see-submit-bar__suffix {
  margin-left: 8rpx;
  font-size: 24rpx;
  color: var(--see-tips-color, #969799);
}

.see-submit-bar__right {
  flex-shrink: 0;
}
</style>
