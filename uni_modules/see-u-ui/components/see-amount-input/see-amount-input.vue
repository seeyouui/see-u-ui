<template>
  <view class="see-amount-input" :class="rootClass">
    <view
      class="see-amount-input__field"
      role="textbox"
      :aria-label="resolvedAria"
      :aria-disabled="isDisabled ? 'true' : 'false'"
      :aria-readonly="isReadonly ? 'true' : 'false'"
      @tap="openKeyboard"
    >
      <text class="see-amount-input__currency">{{ currency }}</text>
      <text class="see-amount-input__value" :class="{ 'see-amount-input__value--placeholder': !modelValue }">
        {{ modelValue || resolvedPlaceholder }}
      </text>
      <text
        v-if="isClearable && modelValue && !isDisabled && !isReadonly"
        class="see-amount-input__clear"
        role="button"
        :aria-label="t('amountInput.clearAria')"
        @tap.stop="clear"
      >
        ×
      </text>
    </view>

    <see-number-keyboard
      v-if="isKeyboard"
      v-model:show="showKeyboard"
      :model-value="modelValue"
      mode="decimal"
      :title="resolvedKeyboardTitle"
      :max-length="0"
      @on-input="onKeyInput"
      @on-delete="onKeyDelete"
      @on-close="onKeyClose"
    />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeAmountInput 金额输入
 * @description 金额输入框，默认联动 SeeNumberKeyboard（decimal），支持货币符号、小数位与最大/最小值
 * @tutorial https://www.seeuui.cn/components/amount-input/
 */
import { computed, ref } from 'vue'
import SeeNumberKeyboard from '../see-number-keyboard/see-number-keyboard.vue'
import { useI18n } from '../../locale'
import type { SeeAmountInputEmits, SeeAmountInputExpose, SeeAmountInputProps } from './type'

defineOptions({ name: 'SeeAmountInput' })

const props = withDefaults(defineProps<SeeAmountInputProps>(), {
  modelValue: '',
  currency: '¥',
  decimals: 2,
  max: '',
  min: '',
  placeholder: '',
  size: 'default',
  isDisabled: false,
  isReadonly: false,
  isClearable: false,
  isKeyboard: true,
  keyboardTitle: '',
  ariaLabel: ''
})

const emit = defineEmits<SeeAmountInputEmits>()
const { t } = useI18n()
const showKeyboard = ref(false)

const resolvedPlaceholder = computed(() => props.placeholder || t('amountInput.placeholder'))
const resolvedKeyboardTitle = computed(() => props.keyboardTitle || t('amountInput.keyboardTitle'))
const resolvedAria = computed(() => props.ariaLabel || resolvedPlaceholder.value)

const rootClass = computed(() => ({
  ['see-amount-input--' + props.size]: true,
  'see-amount-input--disabled': props.isDisabled,
  'see-amount-input--readonly': props.isReadonly
}))

const clampValue = (raw: string): string => {
  if (!raw) return ''
  let next = raw
  if (props.max !== '' && props.max !== undefined && Number(next) > Number(props.max)) {
    next = String(props.max)
  }
  if (props.min !== '' && props.min !== undefined && Number(next) < Number(props.min)) {
    next = String(props.min)
  }
  return next
}

const appendKey = (key: string) => {
  const current = props.modelValue || ''
  if (key === '.') {
    if (props.decimals <= 0) return
    if (current.includes('.')) return
    const next = current ? current + '.' : '0.'
    emit('update:modelValue', next)
    emit('onChange', next)
    return
  }
  if (!/^\d$/.test(key)) return

  let next = current + key
  if (current === '0' && key !== '.') next = key

  const parts = next.split('.')
  if (parts[1] && parts[1].length > props.decimals) return

  next = clampValue(next)
  emit('update:modelValue', next)
  emit('onChange', next)
}

const onKeyInput = (key: string) => {
  if (props.isDisabled || props.isReadonly) return
  appendKey(key)
}

const onKeyDelete = () => {
  if (props.isDisabled || props.isReadonly) return
  const current = props.modelValue || ''
  if (!current) return
  const next = current.slice(0, -1)
  emit('update:modelValue', next)
  emit('onChange', next)
}

const onKeyClose = () => {
  showKeyboard.value = false
  emit('onBlur')
  emit('onConfirm', props.modelValue || '')
}

const openKeyboard = () => {
  if (props.isDisabled) return
  if (!props.isKeyboard) return
  showKeyboard.value = true
  emit('onFocus')
}

const closeKeyboard = () => {
  showKeyboard.value = false
}

const clear = () => {
  if (props.isDisabled || props.isReadonly) return
  emit('update:modelValue', '')
  emit('onChange', '')
  emit('onClear')
}

defineExpose<SeeAmountInputExpose>({
  openKeyboard,
  closeKeyboard,
  clear
})
</script>

<style lang="scss" scoped>
.see-amount-input {
  width: 100%;

  &--disabled {
    opacity: 0.55;
  }

  &__field {
    display: flex;
    align-items: center;
    gap: 8rpx;
    width: 100%;
    box-sizing: border-box;
    padding: 0 24rpx;
    height: 88rpx;
    border-radius: 12rpx;
    border: 1px solid var(--see-border-color, #dcdfe6);
    background: var(--see-bg-color, #ffffff);
  }

  &--small &__field {
    height: 68rpx;
    padding: 0 18rpx;
  }

  &--large &__field {
    height: 104rpx;
    padding: 0 28rpx;
  }

  &__currency {
    font-size: 36rpx;
    font-weight: 600;
    color: var(--see-main-color, #303133);
  }

  &__value {
    flex: 1;
    min-width: 0;
    font-size: 40rpx;
    font-weight: 600;
    color: var(--see-main-color, #303133);

    &--placeholder {
      font-weight: 400;
      font-size: 30rpx;
      color: var(--see-tips-color, #909399);
    }
  }

  &__clear {
    width: 36rpx;
    height: 36rpx;
    border-radius: 50%;
    background: var(--see-border-color, #c8c9cc);
    color: #fff;
    font-size: 24rpx;
    line-height: 36rpx;
    text-align: center;
  }
}
</style>
