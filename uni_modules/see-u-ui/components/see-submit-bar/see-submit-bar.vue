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
          <text class="see-submit-bar__label">{{ label }}</text>
          <text class="see-submit-bar__currency">{{ currency }}</text>
          <text class="see-submit-bar__price">{{ integerPart }}</text>
          <text v-if="decimalLength > 0" class="see-submit-bar__decimal">.{{ decimalPart }}</text>
          <text v-if="suffixLabel" class="see-submit-bar__suffix">{{ suffixLabel }}</text>
        </slot>
      </view>
      <view class="see-submit-bar__right">
        <slot name="button">
          <see-button :title="buttonText" :type="buttonType" size="default" :is-disabled="isDisabled" :loading="isLoading" @click="handleSubmit" />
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

const normalized = computed(() => {
  const n = Number(props.price) || 0
  const fixed = n.toFixed(Math.max(0, props.decimalLength))
  const [integerPart, decimalPart = ''] = fixed.split('.')
  return { integerPart, decimalPart }
})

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
