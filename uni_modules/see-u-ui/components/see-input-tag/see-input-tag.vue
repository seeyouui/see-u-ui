<template>
  <view class="see-input-tag-wrapper" :class="{ 'see-input-tag-wrapper--disabled': isDisabled }">
    <view
      class="see-input-tag"
      :class="rootClass"
      role="group"
      :aria-label="resolvedAria"
      :aria-disabled="isDisabled ? 'true' : 'false'"
      @tap="handleContainerTap"
    >
      <view class="see-input-tag__list">
        <view v-for="(tag, idx) in tags" :key="tag + '-' + idx" class="see-input-tag__item" :class="'see-input-tag__item--' + tagType">
          <slot name="tag" :tag="tag" :index="idx" :remove="() => removeTag(idx)">
            <text class="see-input-tag__text">{{ tag }}</text>
            <text v-if="canEdit" class="see-input-tag__remove" role="button" :aria-label="t('inputTag.removeAria')" @tap.stop="removeTag(idx)">
              ×
            </text>
          </slot>
        </view>

        <input
          v-if="!isDisabled && !isReadonly && !isAtMax"
          ref="inputRef"
          class="see-input-tag__input"
          :value="inputValue"
          :placeholder="tags.length === 0 ? resolvedPlaceholder : ''"
          :maxlength="maxLength > 0 ? maxLength : -1"
          :focus="isFocused"
          confirm-type="done"
          @input="handleInput"
          @confirm="handleConfirm"
          @focus="handleFocus"
          @blur="handleBlur"
          @keydown="handleKeydown"
        />
      </view>

      <text
        v-if="isClearable && canEdit && tags.length > 0"
        class="see-input-tag__clear"
        role="button"
        :aria-label="t('inputTag.clearAria')"
        @tap.stop="clear"
      >
        ×
      </text>
    </view>

    <view v-if="availableSuggestions.length > 0 && canEdit" class="see-input-tag__suggestions">
      <view v-for="item in availableSuggestions" :key="item" class="see-input-tag__suggestion" role="button" @tap="addTag(item)">
        <text class="see-input-tag__suggestion-text">+ {{ item }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeInputTag 标签输入框
 * @description 支持回车/分隔符/失焦添加标签、退格删除、去重、数量上限与快捷推荐标签
 * @tutorial https://www.seeuui.cn/components/input-tag/
 */
import { computed, ref } from 'vue'
import { useI18n } from '../../locale'
import type { SeeInputTagEmits, SeeInputTagExpose, SeeInputTagProps } from './type'

defineOptions({ name: 'SeeInputTag' })

const props = withDefaults(defineProps<SeeInputTagProps>(), {
  modelValue: () => [],
  placeholder: '',
  size: 'default',
  tagType: 'primary',
  max: 0,
  maxLength: 0,
  delimiter: ',',
  isSaveOnBlur: true,
  isAllowDuplicate: false,
  isTrim: true,
  isClearable: false,
  isDisabled: false,
  isReadonly: false,
  suggestions: () => [],
  validate: undefined,
  ariaLabel: ''
})

const emit = defineEmits<SeeInputTagEmits>()
const { t } = useI18n()

const inputRef = ref<{ focus?: () => void; blur?: () => void } | null>(null)
const inputValue = ref('')
const isFocused = ref(false)

const tags = computed(() => (Array.isArray(props.modelValue) ? props.modelValue : []))
const canEdit = computed(() => !props.isDisabled && !props.isReadonly)
const isAtMax = computed(() => props.max > 0 && tags.value.length >= props.max)
const resolvedPlaceholder = computed(() => props.placeholder || t('inputTag.placeholder'))
const resolvedAria = computed(() => props.ariaLabel || resolvedPlaceholder.value)

const availableSuggestions = computed(() => {
  if (!Array.isArray(props.suggestions) || props.suggestions.length === 0) return []
  if (isAtMax.value) return []
  if (props.isAllowDuplicate) return props.suggestions
  const existing = new Set(tags.value)
  return props.suggestions.filter((s) => !existing.has(s))
})

const rootClass = computed(() => ({
  ['see-input-tag--' + props.size]: true,
  'see-input-tag--focused': isFocused.value,
  'see-input-tag--disabled': props.isDisabled,
  'see-input-tag--readonly': props.isReadonly
}))

const addTag = (raw: string): boolean => {
  if (!canEdit.value) return false
  const val = props.isTrim ? raw.trim() : raw
  if (!val) return false

  const finalVal = props.maxLength > 0 && val.length > props.maxLength ? val.slice(0, props.maxLength) : val

  if (props.max > 0 && tags.value.length >= props.max) {
    emit('onExceed', finalVal, props.max)
    return false
  }

  if (!props.isAllowDuplicate && tags.value.includes(finalVal)) {
    emit('onDuplicate', finalVal)
    return false
  }

  if (typeof props.validate === 'function' && !props.validate(finalVal)) {
    return false
  }

  const next = [...tags.value, finalVal]
  emit('update:modelValue', next)
  emit('onAdd', finalVal, next)
  emit('onChange', next)
  return true
}

const commitInput = () => {
  if (!inputValue.value) return
  const raw = inputValue.value
  inputValue.value = ''
  if (props.delimiter && raw.includes(props.delimiter)) {
    const parts = raw.split(props.delimiter)
    for (const part of parts) {
      if (part) addTag(part)
    }
  } else {
    addTag(raw)
  }
}

const removeTag = (index: number) => {
  if (!canEdit.value) return
  if (index < 0 || index >= tags.value.length) return
  const removed = tags.value[index]
  const next = tags.value.filter((_, i) => i !== index)
  emit('update:modelValue', next)
  emit('onRemove', removed, index, next)
  emit('onChange', next)
}

const clear = () => {
  if (!canEdit.value) return
  inputValue.value = ''
  if (tags.value.length === 0) return
  const next: string[] = []
  emit('update:modelValue', next)
  emit('onClear')
  emit('onChange', next)
}

const handleInput = (e: Event | { detail?: { value?: string }; target?: { value?: string } }) => {
  const detailVal = (e as { detail?: { value?: string } })?.detail?.value
  const targetVal = (e as { target?: { value?: string } })?.target?.value
  const val = detailVal !== undefined ? String(detailVal) : targetVal !== undefined ? String(targetVal) : ''

  if (props.delimiter && val.includes(props.delimiter)) {
    const parts = val.split(props.delimiter)
    const remainder = parts.pop() || ''
    for (const part of parts) {
      if (part) addTag(part)
    }
    inputValue.value = remainder
  } else {
    inputValue.value = val
  }
}

const handleConfirm = () => {
  commitInput()
}

const handleKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (e.key === 'Enter') {
    e.preventDefault?.()
    commitInput()
  } else if (e.key === 'Backspace' && !inputValue.value && tags.value.length > 0) {
    removeTag(tags.value.length - 1)
  }
  // #endif
}

const handleFocus = () => {
  isFocused.value = true
  emit('onFocus')
}

const handleBlur = () => {
  isFocused.value = false
  if (props.isSaveOnBlur && inputValue.value) {
    commitInput()
  }
  emit('onBlur')
}

const handleContainerTap = () => {
  if (!canEdit.value) return
  focus()
}

const focus = () => {
  if (!canEdit.value) return
  isFocused.value = true
  // #ifdef H5
  inputRef.value?.focus?.()
  // #endif
}

const blur = () => {
  isFocused.value = false
  // #ifdef H5
  inputRef.value?.blur?.()
  // #endif
}

defineExpose<SeeInputTagExpose>({
  focus,
  blur,
  clear,
  addTag
})
</script>

<style lang="scss" scoped>
.see-input-tag-wrapper {
  width: 100%;

  &--disabled {
    opacity: 0.6;
  }
}

.see-input-tag {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  width: 100%;
  box-sizing: border-box;
  padding: 12rpx 18rpx;
  min-height: 76rpx;
  border: 1px solid var(--see-border-color, #dcdfe6);
  border-radius: 12rpx;
  background-color: var(--see-bg-color, #ffffff);
  transition: border-color 0.2s ease;

  &--small {
    min-height: 60rpx;
    padding: 8rpx 14rpx;
  }

  &--large {
    min-height: 92rpx;
    padding: 16rpx 22rpx;
  }

  &--focused {
    border-color: var(--see-primary, #3c9cff);
  }

  &--disabled {
    background-color: var(--see-bg-color-secondary, #f5f7fa);
    cursor: not-allowed;
  }

  &__list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10rpx;
    flex: 1;
    min-width: 0;
  }

  &__item {
    display: inline-flex;
    align-items: center;
    gap: 8rpx;
    padding: 6rpx 14rpx;
    border-radius: 8rpx;
    font-size: 26rpx;
    line-height: 1.3;
    max-width: 100%;

    &--primary {
      background-color: rgba(60, 156, 255, 0.12);
      color: var(--see-primary, #3c9cff);
    }

    &--success {
      background-color: rgba(90, 199, 37, 0.12);
      color: var(--see-success, #5ac725);
    }

    &--warning {
      background-color: rgba(249, 174, 61, 0.14);
      color: var(--see-warning, #f9ae3d);
    }

    &--error {
      background-color: rgba(245, 108, 108, 0.12);
      color: var(--see-error, #f56c6c);
    }

    &--info {
      background-color: var(--see-bg-color-secondary, #f0f2f5);
      color: var(--see-content-color, #606266);
    }
  }

  &__text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__remove {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28rpx;
    height: 28rpx;
    font-size: 26rpx;
    line-height: 1;
    border-radius: 50%;
    cursor: pointer;
    opacity: 0.75;
  }

  &__input {
    flex: 1;
    min-width: 120rpx;
    height: 48rpx;
    font-size: 28rpx;
    color: var(--see-main-color, #303133);
    background: transparent;
    border: none;
    outline: none;
  }

  &__clear {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36rpx;
    height: 36rpx;
    border-radius: 50%;
    background-color: var(--see-border-color, #c8c9cc);
    color: #ffffff;
    font-size: 24rpx;
    line-height: 1;
    flex-shrink: 0;
    cursor: pointer;
  }

  &__suggestions {
    display: flex;
    flex-wrap: wrap;
    gap: 10rpx;
    margin-top: 14rpx;
  }

  &__suggestion {
    padding: 6rpx 16rpx;
    border-radius: 999rpx;
    border: 1px dashed var(--see-border-color, #dcdfe6);
    background-color: var(--see-bg-color-secondary, #f7f8fa);
    cursor: pointer;
  }

  &__suggestion-text {
    font-size: 24rpx;
    color: var(--see-content-color, #606266);
  }
}
</style>
