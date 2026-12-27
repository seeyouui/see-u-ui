<template>
  <view
    class="see-checkbox"
    :class="checkboxClasses"
    role="checkbox"
    :aria-checked="isIndeterminate && !isChecked ? 'mixed' : isChecked ? 'true' : 'false'"
    :aria-disabled="mergedDisabled || mergedReadonly ? 'true' : 'false'"
    :aria-readonly="mergedReadonly ? 'true' : undefined"
    :tabindex="mergedDisabled || mergedReadonly ? -1 : 0"
    :aria-label="label !== undefined && label !== null ? String(label) : undefined"
    @click="handleClick"
    @keydown="handleKeydown"
  >
    <!-- 复选框图标 -->
    <view class="see-checkbox__icon" :style="iconStyle">
      <!-- 半选状态 -->
      <view v-if="isIndeterminate && !isChecked" class="see-checkbox__indeterminate">
        <view class="see-checkbox__indeterminate-line"></view>
      </view>
      <!-- 选中状态 -->
      <view v-else-if="isChecked" class="see-checkbox__checked">
        <view class="see-checkbox__check-mark"></view>
      </view>
    </view>

    <!-- 文字标签 -->
    <text v-if="$slots.default || label !== undefined" class="see-checkbox__label">
      <slot>{{ label }}</slot>
    </text>
  </view>
</template>

<script lang="ts" setup>
/**
 * Checkbox 复选框
 * @description 在一组备选项中进行多选
 * @tutorial https://www.seeuui.cn/components/checkbox/
 *
 * @property {Boolean}                     modelValue      绑定值（v-model）
 * @property {String | Number | Boolean}   label           选中状态的值（用于 CheckboxGroup）
 * @property {Boolean}                     isDisabled      是否禁用
 * @property {Boolean}                     isIndeterminate 半选状态（全选场景）
 * @property {'small' | 'default' | 'large'} size         尺寸
 * @property {Boolean}                     isBorder        是否显示边框
 * @property {String}                      checkedColor    选中时颜色
 * @property {String}                      name            表单字段名
 */
import { computed, inject, onBeforeUnmount, onMounted, watch } from 'vue'
import { formKey, checkboxGroupKey } from '../../utils/shared/form-keys'
import type { CheckboxProps } from './type'

defineOptions({ name: 'SeeCheckbox' })

/** ---------- props ---------- */
const props = withDefaults(defineProps<CheckboxProps>(), {
  modelValue: false,
  label: undefined,
  isDisabled: false,
  isIndeterminate: false,
  size: 'default',
  isBorder: false,
  checkedColor: '',
  name: ''
})

/** ---------- emits ---------- */
const emit = defineEmits<{
  /** v-model 更新 */
  (e: 'update:modelValue', value: boolean): void
  /** 状态变化时触发 */
  (e: 'onChange', value: boolean): void
}>()

/** ---------- inject ---------- */
const checkboxGroup = inject(checkboxGroupKey, null)
const formContext = inject(formKey, null)

/** ---------- computed ---------- */
/** 当前是否选中 */
let checkedLabel: CheckboxProps['label']
const isChecked = computed(() => {
  const label = props.label
  const previous = checkedLabel
  checkedLabel = label
  if (!checkboxGroup || label === undefined) return props.modelValue
  const hasValue = checkboxGroup.hasValue
  if (typeof hasValue === 'function') return hasValue(label, !Object.is(previous, label))
  const values = checkboxGroup.modelValue
  return Array.isArray(values) && values.includes(label)
})

const mergedDisabled = computed(() => props.isDisabled || checkboxGroup?.isDisabled || formContext?.props?.isDisabled || false)
const mergedReadonly = computed(() => checkboxGroup?.isReadonly || formContext?.props?.isReadonly || false)

/** 复选框样式类 */
const checkboxClasses = computed(() => {
  const size = props.size || checkboxGroup?.size || formContext?.props?.size || 'default'
  const classes: string[] = [`see-checkbox--${size}`]
  if (isChecked.value) classes.push('is-checked')
  if (props.isIndeterminate && !isChecked.value) classes.push('is-indeterminate')
  if (mergedDisabled.value) classes.push('is-disabled')
  if (mergedReadonly.value) classes.push('is-readonly')
  if (props.isBorder || checkboxGroup?.isBorder) classes.push('is-border')
  return classes.join(' ')
})

/** 图标样式 */
const iconStyle = computed(() => {
  const style: Record<string, string> = {}

  const color = props.checkedColor || checkboxGroup?.checkedColor
  if (color && isChecked.value) style.backgroundColor = color
  if (color && (isChecked.value || props.isIndeterminate)) style.borderColor = color
  return style
})

/** ---------- methods ---------- */
let isUnmounted = false

const handleClick = () => {
  if (isUnmounted || mergedDisabled.value || mergedReadonly.value) return

  if (checkboxGroup && props.label !== undefined) {
    if (!isChecked.value && checkboxGroup.max > 0 && checkboxGroup.modelValue.length >= checkboxGroup.max) return
    if (isChecked.value && checkboxGroup.min > 0 && checkboxGroup.modelValue.length <= checkboxGroup.min) return
    checkboxGroup.toggle(props.label)
  } else {
    const newValue = !props.modelValue
    emit('update:modelValue', newValue)
    emit('onChange', newValue)
  }
}

/**
 * @title 键盘切换（H5）
 * @description Enter / 空格键切换复选框状态；禁用 / 只读 / 超出数量限制时不响应。空格键阻止默认滚动
 */
const handleKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return
  e.preventDefault?.()
  // 长按产生的重复 keydown 不应反复切换
  if (e.repeat) return
  handleClick()
  // #endif
}

/** ---------- lifecycle ---------- */
if (checkboxGroup) {
  onMounted(() => {
    if (props.label !== undefined) checkboxGroup.register(props.label)
  })

  // label 动态变化时，重新向 Group 注册，避免 checkAll 等仍使用旧 label
  watch(
    () => props.label,
    (next, prev) => {
      if (isUnmounted) return
      if (prev !== undefined) checkboxGroup.unregister(prev)
      if (next !== undefined) checkboxGroup.register(next)
    }
  )
}

onBeforeUnmount(() => {
  isUnmounted = true
  if (props.label !== undefined) checkboxGroup?.unregister(props.label)
})

/** ---------- expose ---------- */
defineExpose({
  /** 是否选中 */
  isChecked: () => isChecked.value,
  /** 是否禁用 */
  isDisabled: () => mergedDisabled.value
})
</script>

<style lang="scss" scoped>
.see-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 16rpx;
  -webkit-user-select: none;
  user-select: none;
  cursor: pointer;
  transition: opacity 0.2s ease;

  /* ---------- 尺寸 ---------- */
  @each $size, $icon, $radius, $line, $thickness, $width, $height, $stroke, $font in (small, 32rpx, 6rpx, 16rpx, 2rpx, 8rpx, 14rpx, 2rpx, 24rpx),
    (default, 40rpx, 8rpx, 20rpx, 3rpx, 10rpx, 18rpx, 3rpx, 28rpx), (large, 48rpx, 10rpx, 24rpx, 4rpx, 12rpx, 22rpx, 3rpx, 32rpx)
  {
    &--#{$size} {
      .see-checkbox__icon {
        width: $icon;
        height: $icon;
        border-radius: $radius;
      }

      .see-checkbox__indeterminate-line {
        width: $line;
        height: $thickness;
      }

      .see-checkbox__check-mark {
        width: $width;
        height: $height;
        border-width: $stroke;
      }

      .see-checkbox__label {
        font-size: $font;
      }
    }
  }

  /* ---------- 图标 ---------- */
  &__icon {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--see-bg-color);
    border: 2rpx solid var(--see-border-color);
    transition: all 0.2s ease;
    flex-shrink: 0;
  }

  /* ---------- 半选状态 ---------- */
  &__indeterminate {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  &__indeterminate-line {
    background-color: var(--see-primary);
    border-radius: 2rpx;
  }

  /* ---------- 选中状态 ---------- */
  &__checked {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  &__check-mark {
    border-style: solid;
    border-color: var(--see-text);
    border-top: 0;
    border-left: 0;
    transform: rotate(45deg) translate(-10%, -10%);
  }

  /* ---------- 文字标签 ---------- */
  &__label {
    color: var(--see-main-color);
    line-height: 1.5;
  }

  /* ---------- 选中状态 ---------- */
  &.is-checked {
    .see-checkbox__icon {
      background-color: var(--see-primary);
      border-color: var(--see-primary);
    }
  }

  /* ---------- 半选状态 ---------- */
  &.is-indeterminate {
    .see-checkbox__icon {
      background-color: var(--see-bg-color);
      border-color: var(--see-primary);
    }
  }

  /* ---------- 边框状态 ---------- */
  &.is-border {
    padding: 12rpx 20rpx;
    border: 2rpx solid var(--see-border-four-color);
    border-radius: 8rpx;

    &.is-checked {
      border-color: var(--see-primary);
      background-color: var(--see-primary-light);
    }
  }

  /* ---------- 禁用状态 ---------- */
  &.is-disabled {
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;

    .see-checkbox__icon {
      background-color: var(--see-info-disabled);
      border-color: var(--see-border-three-color);
    }

    &.is-checked .see-checkbox__icon {
      background-color: var(--see-primary-disabled);
      border-color: var(--see-primary-disabled);
    }

    &.is-indeterminate .see-checkbox__icon {
      background-color: var(--see-bg-color);
      border-color: var(--see-border-three-color);
    }

    &.is-indeterminate .see-checkbox__indeterminate-line {
      background-color: var(--see-border-three-color);
    }
  }

  /* ---------- 只读状态 ---------- */
  &.is-readonly {
    cursor: default;
    pointer-events: none;
  }
}
</style>
