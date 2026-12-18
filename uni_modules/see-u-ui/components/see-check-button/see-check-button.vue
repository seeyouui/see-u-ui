<template>
  <view class="see-check-button" :class="rootClass" role="group" :aria-label="resolvedAria" :aria-disabled="isDisabled ? 'true' : 'false'">
    <view
      v-for="item in options"
      :key="String(item.value)"
      class="see-check-button__item"
      :class="{
        'see-check-button__item--active': isActive(item.value),
        'see-check-button__item--disabled': isDisabled || item.isDisabled
      }"
      role="button"
      :aria-pressed="isActive(item.value) ? 'true' : 'false'"
      :aria-disabled="isDisabled || item.isDisabled ? 'true' : 'false'"
      @tap="toggle(item)"
    >
      <slot name="option" :option="item" :active="isActive(item.value)">
        <text class="see-check-button__label">{{ item.label }}</text>
      </slot>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeCheckButton 可选按钮组
 * @description 单选/多选标签按钮组，适合筛选、快捷选项与表单标签选择
 * @tutorial https://www.seeuui.cn/components/check-button/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { CheckButtonOption, SeeCheckButtonEmits, SeeCheckButtonExpose, SeeCheckButtonProps } from './type'

defineOptions({ name: 'SeeCheckButton' })

const props = withDefaults(defineProps<SeeCheckButtonProps>(), {
  modelValue: undefined,
  options: () => [],
  isMultiple: false,
  max: 0,
  size: 'default',
  isBlock: false,
  isRound: false,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeCheckButtonEmits>()
const { t } = useI18n()

const resolvedAria = computed(() => props.ariaLabel || t('checkButton.aria'))

const rootClass = computed(() => ({
  ['see-check-button--' + props.size]: true,
  'see-check-button--block': props.isBlock,
  'see-check-button--round': props.isRound,
  'see-check-button--disabled': props.isDisabled
}))

const selectedSet = computed(() => {
  if (props.isMultiple) {
    const arr = Array.isArray(props.modelValue) ? props.modelValue : []
    return new Set(arr.map(String))
  }
  if (props.modelValue === undefined || props.modelValue === null || props.modelValue === '') {
    return new Set<string>()
  }
  return new Set([String(props.modelValue)])
})

const isActive = (value: string | number) => selectedSet.value.has(String(value))

const toggle = (option: CheckButtonOption) => {
  if (props.isDisabled || option.isDisabled) return

  if (props.isMultiple) {
    const current = Array.isArray(props.modelValue) ? [...props.modelValue] : []
    const idx = current.findIndex((v) => String(v) === String(option.value))
    if (idx >= 0) {
      current.splice(idx, 1)
    } else {
      if (props.max > 0 && current.length >= props.max) return
      current.push(option.value)
    }
    emit('update:modelValue', current)
    emit('onChange', current, option)
  } else {
    const next = isActive(option.value) ? undefined : option.value
    emit('update:modelValue', next)
    emit('onChange', next, option)
  }
}

const clear = () => {
  const empty = props.isMultiple ? ([] as Array<string | number>) : undefined
  emit('update:modelValue', empty)
}

defineExpose<SeeCheckButtonExpose>({ clear })
</script>

<style lang="scss" scoped>
.see-check-button {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;

  &--block {
    .see-check-button__item {
      flex: 1;
      justify-content: center;
    }
  }

  &__item {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 12rpx 24rpx;
    border-radius: 12rpx;
    border: 1px solid var(--see-border-color, #dcdfe6);
    background-color: var(--see-bg-color, #ffffff);
    color: var(--see-content-color, #606266);
    cursor: pointer;
    user-select: none;
    transition: all 0.15s ease;

    &--active {
      border-color: var(--see-primary, #3c9cff);
      background-color: rgba(60, 156, 255, 0.1);
      color: var(--see-primary, #3c9cff);
    }

    &--disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
  }

  &--round &__item {
    border-radius: 999rpx;
  }

  &--small &__item {
    padding: 8rpx 18rpx;
  }

  &--large &__item {
    padding: 16rpx 28rpx;
  }

  &__label {
    font-size: 26rpx;
    line-height: 1.3;
  }

  &--small &__label {
    font-size: 24rpx;
  }

  &--large &__label {
    font-size: 28rpx;
  }
}
</style>
