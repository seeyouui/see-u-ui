<template>
  <view class="see-delivery" :class="{ 'see-delivery--disabled': isDisabled }" role="radiogroup" :aria-label="resolvedAria">
    <text v-if="isTitle" class="see-delivery__title">{{ resolvedTitle }}</text>
    <view
      v-for="(option, i) in options"
      :key="option.value"
      class="see-delivery__item"
      :class="{ 'see-delivery__item--disabled': isDisabled || option.disabled, 'see-delivery__item--active': option.value === modelValue }"
      role="radio"
      :aria-checked="option.value === modelValue ? 'true' : 'false'"
      :aria-disabled="isDisabled || option.disabled ? 'true' : 'false'"
      :aria-label="option.label"
      @tap.stop="handleSelect(option, i)"
    >
      <view class="see-delivery__radio" :class="{ 'see-delivery__radio--on': option.value === modelValue }" aria-hidden="true">
        <view v-if="option.value === modelValue" class="see-delivery__radio-dot" />
      </view>
      <view class="see-delivery__info">
        <text class="see-delivery__label">{{ option.label }}</text>
        <text v-if="option.desc" class="see-delivery__desc">{{ option.desc }}</text>
      </view>
      <text v-if="option.fee !== undefined && option.fee !== ''" class="see-delivery__fee">
        {{ feeText(option.fee) }}
      </text>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeDelivery 配送方式
 * @description 配送方式选择：单选列表展示配送方式、说明与运费，支持禁用。
 * @tutorial https://www.seeuui.cn/components/delivery/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { DeliveryOption, SeeDeliveryEmits, SeeDeliveryExpose, SeeDeliveryProps } from './type'

defineOptions({ name: 'SeeDelivery' })

const props = withDefaults(defineProps<SeeDeliveryProps>(), {
  modelValue: '',
  options: () => [],
  title: '',
  isTitle: true,
  currency: '¥',
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeDeliveryEmits>()
const { t } = useI18n()

const resolvedTitle = computed(() => props.title || t('delivery.title'))
const resolvedAria = computed(() => props.ariaLabel || resolvedTitle.value)

const feeText = (fee: number | string) => {
  const n = typeof fee === 'number' ? fee : parseFloat(fee || '0')
  if (!Number.isFinite(n) || n <= 0) return t('delivery.free')
  return props.currency + n.toFixed(2)
}

const selected = computed(() => props.options.find((o) => o.value === props.modelValue))

const handleSelect = (option: DeliveryOption, _index: number) => {
  if (props.isDisabled || option.disabled) return
  if (option.value === props.modelValue) return
  emit('update:modelValue', option.value)
  emit('onChange', option.value, option)
}

defineExpose<SeeDeliveryExpose>({
  get selected() {
    return selected.value
  }
})
</script>

<style lang="scss" scoped>
.see-delivery {
  padding: 8rpx 24rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-delivery--disabled {
  opacity: 0.6;
}

.see-delivery__title {
  display: block;
  padding: 16rpx 0 8rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: var(--see-text-color, #323233);
}

.see-delivery__item {
  display: flex;
  align-items: center;
  padding: 22rpx 0;
  border-bottom: 1px solid var(--see-border-color, #ebedf0);
}

.see-delivery__item:last-child {
  border-bottom: none;
}

.see-delivery__item--disabled {
  opacity: 0.5;
}

.see-delivery__radio {
  flex-shrink: 0;
  width: 36rpx;
  height: 36rpx;
  margin-right: 20rpx;
  border: 1px solid var(--see-border-color, #c8c9cc);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.see-delivery__radio--on {
  border-color: var(--see-primary, #3c9cff);
}

.see-delivery__radio-dot {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  background: var(--see-primary, #3c9cff);
}

.see-delivery__info {
  flex: 1;
  min-width: 0;
}

.see-delivery__label {
  display: block;
  font-size: 28rpx;
  color: var(--see-text-color, #323233);
}

.see-delivery__item--active .see-delivery__label {
  color: var(--see-primary, #3c9cff);
}

.see-delivery__desc {
  display: block;
  margin-top: 4rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #969799);
}

.see-delivery__fee {
  flex-shrink: 0;
  margin-left: 16rpx;
  font-size: 26rpx;
  color: var(--see-text-color, #323233);
}
</style>
