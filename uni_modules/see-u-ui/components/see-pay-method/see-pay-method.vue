<template>
  <view class="see-pay-method" :class="{ 'see-pay-method--disabled': isDisabled }" role="radiogroup" :aria-label="resolvedAria">
    <text v-if="isTitle" class="see-pay-method__title">{{ resolvedTitle }}</text>
    <view
      v-for="option in options"
      :key="option.value"
      class="see-pay-method__item"
      :class="{
        'see-pay-method__item--disabled': isDisabled || option.disabled,
        'see-pay-method__item--active': option.value === modelValue
      }"
      role="radio"
      :aria-checked="option.value === modelValue ? 'true' : 'false'"
      :aria-disabled="isDisabled || option.disabled ? 'true' : 'false'"
      :aria-label="option.label"
      @tap.stop="handleSelect(option)"
    >
      <image v-if="option.iconUrl" class="see-pay-method__icon-img" :src="option.iconUrl" mode="aspectFit" aria-hidden="true" />
      <view v-else class="see-pay-method__icon" aria-hidden="true">
        <text class="see-pay-method__icon-text">{{ option.icon || option.label.slice(0, 1) }}</text>
      </view>
      <view class="see-pay-method__info">
        <view class="see-pay-method__label-row">
          <text class="see-pay-method__label">{{ option.label }}</text>
          <text v-if="option.tag" class="see-pay-method__tag">{{ option.tag }}</text>
        </view>
        <text v-if="option.desc" class="see-pay-method__desc">{{ option.desc }}</text>
      </view>
      <view class="see-pay-method__radio" :class="{ 'see-pay-method__radio--on': option.value === modelValue }" aria-hidden="true">
        <text v-if="option.value === modelValue" class="see-pay-method__radio-check">&#10003;</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeePayMethod 支付方式
 * @description 支付方式选择：单选列表展示图标、名称、说明与标签，支持禁用。
 * @tutorial https://www.seeuui.cn/components/pay-method/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { PayMethodOption, SeePayMethodEmits, SeePayMethodExpose, SeePayMethodProps } from './type'

defineOptions({ name: 'SeePayMethod' })

const props = withDefaults(defineProps<SeePayMethodProps>(), {
  modelValue: '',
  options: () => [],
  title: '',
  isTitle: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeePayMethodEmits>()
const { t } = useI18n()

const resolvedTitle = computed(() => props.title || t('payMethod.title'))
const resolvedAria = computed(() => props.ariaLabel || resolvedTitle.value)

const selected = computed(() => props.options.find((o) => o.value === props.modelValue))

const handleSelect = (option: PayMethodOption) => {
  if (props.isDisabled || option.disabled) return
  if (option.value === props.modelValue) return
  emit('update:modelValue', option.value)
  emit('onChange', option.value, option)
}

defineExpose<SeePayMethodExpose>({
  get selected() {
    return selected.value
  }
})
</script>

<style lang="scss" scoped>
.see-pay-method {
  padding: 8rpx 24rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-pay-method--disabled {
  opacity: 0.6;
}

.see-pay-method__title {
  display: block;
  padding: 16rpx 0 8rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: var(--see-text-color, #323233);
}

.see-pay-method__item {
  display: flex;
  align-items: center;
  padding: 22rpx 0;
  border-bottom: 1px solid var(--see-border-color, #ebedf0);
}

.see-pay-method__item:last-child {
  border-bottom: none;
}

.see-pay-method__item--disabled {
  opacity: 0.5;
}

.see-pay-method__icon,
.see-pay-method__icon-img {
  flex-shrink: 0;
  width: 56rpx;
  height: 56rpx;
  margin-right: 20rpx;
  border-radius: 12rpx;
}

.see-pay-method__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-pay-method__icon-text {
  font-size: 28rpx;
  color: var(--see-text-color, #323233);
}

.see-pay-method__info {
  flex: 1;
  min-width: 0;
}

.see-pay-method__label-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.see-pay-method__label {
  font-size: 28rpx;
  color: var(--see-text-color, #323233);
}

.see-pay-method__tag {
  padding: 0 8rpx;
  border: 1px solid var(--see-error, #ee0a24);
  border-radius: 6rpx;
  font-size: 20rpx;
  line-height: 1.5;
  color: var(--see-error, #ee0a24);
}

.see-pay-method__desc {
  display: block;
  margin-top: 4rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #969799);
}

.see-pay-method__radio {
  flex-shrink: 0;
  width: 36rpx;
  height: 36rpx;
  margin-left: 16rpx;
  border: 1px solid var(--see-border-color, #c8c9cc);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.see-pay-method__radio--on {
  border-color: var(--see-primary, #3c9cff);
  background: var(--see-primary, #3c9cff);
}

.see-pay-method__radio-check {
  font-size: 22rpx;
  line-height: 1;
  color: #fff;
}
</style>
