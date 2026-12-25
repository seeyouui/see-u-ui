<template>
  <view class="see-amount-input" :class="rootClass">
    <view
      class="see-amount-input__field"
      role="textbox"
      :tabindex="isDisabled ? -1 : 0"
      :aria-label="resolvedAria"
      :aria-disabled="isDisabled ? 'true' : 'false'"
      :aria-readonly="isReadonly ? 'true' : 'false'"
      @tap="openKeyboard"
      @keydown="onFieldKeydown"
    >
      <text class="see-amount-input__currency">{{ displayCurrency }}</text>
      <text class="see-amount-input__value" :class="{ 'see-amount-input__value--placeholder': !displayValue }">
        {{ displayValue || resolvedPlaceholder }}
      </text>
      <text
        v-if="isClearable && displayValue && !isDisabled && !isReadonly"
        class="see-amount-input__clear"
        role="button"
        tabindex="0"
        :aria-label="t('amountInput.clearAria')"
        @tap.stop="clear"
        @click.stop="clear"
        @keydown="onClearKeydown"
      >
        ×
      </text>
    </view>

    <see-number-keyboard
      v-if="isKeyboard"
      v-model:show="showKeyboard"
      :model-value="displayValue"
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
import { useField } from '../../utils/hooks/useField'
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

/** ---------- Form 联动（useField） ---------- */
const field = useField({
  field: '',
  getValue: () => props.modelValue
})
const fieldDisabled = field?.isDisabled ?? computed(() => false)
const fieldReadonly = field?.isReadonly ?? computed(() => false)

/** 实际禁用状态（组件自身 + Form 联动） */
const isDisabled = computed(() => props.isDisabled || fieldDisabled.value || false)
/** 实际只读状态（组件自身 + Form 联动） */
const isReadonly = computed(() => props.isReadonly || fieldReadonly.value || false)

const resolvedPlaceholder = computed(() => props.placeholder || t('amountInput.placeholder'))
const resolvedKeyboardTitle = computed(() => props.keyboardTitle || t('amountInput.keyboardTitle'))
const resolvedAria = computed(() => props.ariaLabel || resolvedPlaceholder.value)

const rootClass = computed(() => ({
  ['see-amount-input--' + props.size]: true,
  'see-amount-input--disabled': isDisabled.value,
  'see-amount-input--readonly': isReadonly.value
}))

/** 小数位数：无效（NaN / Infinity / 负数 / null）回退为 2，小数向下取整 */
const decimalsLimit = computed(() => {
  const raw = props.decimals as unknown
  if (raw === null || raw === undefined || raw === '') return 2
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 0) return 2
  return Math.floor(n)
})

/** 解析边界值：空串、null、undefined、非有限数或负数视为不限制 */
const parseBound = (v: unknown): number | null => {
  if (v === '' || v === null || v === undefined) return null
  const n = typeof v === 'number' ? v : Number(String(v).trim())
  if (!Number.isFinite(n) || n < 0) return null
  return n
}

/** 规范化金额字符串：仅保留数字与第一个小数点，去掉多余的前导零 */
const sanitizeAmount = (v: unknown): string => {
  if (v === null || v === undefined) return ''
  if (typeof v === 'number' && !Number.isFinite(v)) return ''
  let s = typeof v === 'string' ? v : String(v)
  s = s.replace(/[^\d.]/g, '')
  const dot = s.indexOf('.')
  if (dot !== -1) s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, '')
  // 去掉多余前导零：007 -> 7，00.5 -> 0.5，保留 0 与 0.x
  s = s.replace(/^0+(?=\d)/, '')
  if (s.startsWith('.')) s = '0' + s
  return s
}

/** 当前展示值（对外部传入的非法 modelValue 做规范化） */
const displayValue = computed(() => sanitizeAmount(props.modelValue))

/** 货币符号展示值：null / undefined 视为空串 */
const displayCurrency = computed(() => {
  const c = props.currency as unknown
  if (c === null || c === undefined) return ''
  return typeof c === 'string' ? c : String(c)
})

const clampValue = (raw: string): string => {
  if (!raw) return ''
  let next = raw
  const max = parseBound(props.max)
  const min = parseBound(props.min)
  if (max !== null && Number(next) > max) {
    next = String(max)
  }
  if (min !== null && Number(next) < min) {
    next = String(min)
  }
  return next
}

const appendKey = (key: string) => {
  const current = displayValue.value
  if (key === '.') {
    if (decimalsLimit.value <= 0) return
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
  if (parts[1] && parts[1].length > decimalsLimit.value) return

  next = clampValue(next)
  emit('update:modelValue', next)
  emit('onChange', next)
}

const onKeyInput = (key: string) => {
  if (isDisabled.value || isReadonly.value) return
  appendKey(key)
}

const onKeyDelete = () => {
  if (isDisabled.value || isReadonly.value) return
  const current = displayValue.value
  if (!current) return
  const next = current.slice(0, -1)
  emit('update:modelValue', next)
  emit('onChange', next)
}

const onKeyClose = () => {
  showKeyboard.value = false
  emit('onBlur')
  emit('onConfirm', displayValue.value)
}

const openKeyboard = () => {
  if (isDisabled.value) return
  if (!props.isKeyboard) return
  if (showKeyboard.value) return
  showKeyboard.value = true
  emit('onFocus')
}

/** 键盘事件是否为激活键（Enter / Space） */
const isActivateKey = (e: KeyboardEvent): boolean => e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar'

/** 输入框键盘激活（H5）：Enter / Space 打开键盘 */
const onFieldKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (!isActivateKey(e)) return
  e.preventDefault?.()
  if (e.repeat) return
  openKeyboard()
  // #endif
}

/** 清空按钮键盘激活（H5）：Enter / Space */
const onClearKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (!isActivateKey(e)) return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  clear()
  // #endif
}

const closeKeyboard = () => {
  showKeyboard.value = false
}

/** 同一次点击在 H5 上可能同时触发 tap 与 click，短时间内只处理一次 */
let lastClearAt = 0

const clear = () => {
  if (isDisabled.value || isReadonly.value) return
  const now = Date.now()
  if (now - lastClearAt < 50) return
  lastClearAt = now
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
