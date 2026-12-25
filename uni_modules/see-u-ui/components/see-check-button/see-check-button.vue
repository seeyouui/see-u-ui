<template>
  <view class="see-check-button" :class="rootClass" role="group" :aria-label="resolvedAria" :aria-disabled="isDisabled ? 'true' : 'false'">
    <template v-for="(item, index) in normalizedOptions" :key="index">
      <view
        v-if="!isPlaceholder(item)"
        class="see-check-button__item"
        :class="{
          'see-check-button__item--active': isActive(item.value),
          'see-check-button__item--disabled': isDisabled || item.isDisabled
        }"
        role="button"
        :aria-pressed="isActive(item.value) ? 'true' : 'false'"
        :aria-disabled="isDisabled || item.isDisabled ? 'true' : 'false'"
        :tabindex="isDisabled || item.isDisabled ? -1 : 0"
        @tap="toggle(item)"
        @keydown="handleKeydown($event, item)"
      >
        <slot name="option" :option="item" :active="isActive(item.value)">
          <text class="see-check-button__label">{{ item.label }}</text>
        </slot>
      </view>
    </template>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeCheckButton 可选按钮组
 * @description 单选/多选标签按钮组，适合筛选、快捷选项与表单标签选择
 * @tutorial https://www.seeuui.cn/components/check-button/
 */
import { computed, onBeforeUnmount } from 'vue'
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

let isUnmounted = false
onBeforeUnmount(() => {
  isUnmounted = true
})

const PLACEHOLDER = { value: '', label: '', isDisabled: true } as CheckButtonOption

// options 非数组（null / 字符串 / 对象等）时按空列表处理；null / 非对象的选项隐藏
const normalizedOptions = computed<CheckButtonOption[]>(() =>
  Array.isArray(props.options) ? props.options.map((o) => (o && typeof o === 'object' ? o : PLACEHOLDER)) : []
)

const isPlaceholder = (item: CheckButtonOption) => item === PLACEHOLDER

// 多选时 modelValue 不是数组：标量值视为只选中该项，null / undefined 视为未选中
const multipleValues = (): Array<string | number> => {
  const v = props.modelValue
  if (Array.isArray(v)) return [...v]
  if (v === undefined || v === null || v === '') return []
  return [v as string | number]
}

const resolvedAria = computed(() => props.ariaLabel || t('checkButton.aria'))

const rootClass = computed(() => ({
  ['see-check-button--' + props.size]: true,
  'see-check-button--block': props.isBlock,
  'see-check-button--round': props.isRound,
  'see-check-button--disabled': props.isDisabled
}))

const selectedSet = computed(() => {
  if (props.isMultiple) {
    return new Set(multipleValues().map(String))
  }
  const v = props.modelValue
  if (v === undefined || v === null || v === '') return new Set<string>()
  // 单选时 modelValue 误传数组：只取第一个值，避免多个按钮同时显示为选中
  if (Array.isArray(v)) return v.length ? new Set([String(v[0])]) : new Set<string>()
  return new Set([String(v)])
})

const isActive = (value: string | number) => selectedSet.value.has(String(value))

const toggle = (option: CheckButtonOption) => {
  if (isUnmounted || !option || isPlaceholder(option)) return
  if (props.isDisabled || option.isDisabled) return

  if (props.isMultiple) {
    const current = multipleValues()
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

const handleKeydown = (e: KeyboardEvent, option: CheckButtonOption) => {
  // #ifdef H5
  const key = e.key
  if (key !== 'Enter' && key !== ' ' && key !== 'Spacebar') return
  // 阻止空格键滚动页面，并忽略长按产生的重复 keydown
  e.preventDefault?.()
  if (e.repeat) return
  toggle(option)
  // #endif
}

const clear = () => {
  if (isUnmounted) return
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
