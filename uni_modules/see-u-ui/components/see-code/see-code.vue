<template>
  <view
    class="see-code"
    :class="codeClasses"
    :style="codeStyle"
    role="group"
    :aria-disabled="mergedDisabled ? 'true' : 'false'"
    :aria-readonly="mergedReadonly ? 'true' : 'false'"
    :tabindex="containerTabindex"
    @focus="handleContainerFocus"
    @keydown="handleKeydown"
    @click="handleContainerClick"
  >
    <!-- 隐藏的原生 input 接收输入 -->
    <input
      ref="inputRef"
      class="see-code__hidden-input"
      :value="normalizedValue"
      :type="inputType"
      :maxlength="normalizedLength"
      :tabindex="inputTabindex"
      :focus="needFocus"
      :disabled="mergedDisabled"
      :adjust-position="true"
      @input="handleInput"
      @focus="handleFocus"
      @blur="handleBlur"
      @paste="handlePaste"
    />

    <!-- 显示的格子 -->
    <view v-for="(_, index) in normalizedLength" :key="index" class="see-code__cell" :class="getCellClasses(index)" @click="handleCellClick(index)">
      <!-- 遮罩圆点 -->
      <view v-if="isMask && chars[index]" class="see-code__dot"></view>
      <!-- 文字 -->
      <text v-else-if="chars[index]" class="see-code__text">
        {{ chars[index] }}
      </text>
      <!-- 光标 -->
      <view v-if="shouldShowCursor(index)" class="see-code__cursor"></view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeCode 验证码输入框
 * @description 验证码/短密码输入框，支持多种显示模式和遮罩
 * @tutorial https://www.seeuui.cn/components/code/
 *
 * @property {String}   modelValue  绑定值（v-model）
 * @property {Number}   length      验证码长度（默认 4）
 * @property {Boolean}  isFocus     是否自动聚焦（默认 true）
 * @property {Boolean}  isDisabled  是否禁用（默认 false）
 * @property {Boolean}  isReadonly  是否只读（默认 false）
 * @property {String}   size        尺寸（默认 'default'）
 * @property {String}   type        显示类型（默认 'box'）
 * @property {Boolean}  isMask      是否遮罩（默认 false）
 * @property {Number}   gap         格子间距，单位 rpx（默认 10）
 * @property {String}   name        表单字段名
 * @property {String}   keyboard    键盘类型（默认 'number'）
 * @property {Boolean}  isCursor    是否显示光标闪烁动画（默认 false）
 */
import { computed, inject, nextTick, onBeforeUnmount, ref } from 'vue'
import { formKey } from '../../utils/shared/form-keys'
import type { CodeKeyboard, CodeSize, CodeType, FormContext, SeeCodeInstance } from './type'

defineOptions({ name: 'SeeCode' })

/** ---------- props ---------- */
const props = withDefaults(
  defineProps<{
    /** 绑定值（v-model） */
    modelValue?: string
    /** 验证码长度 */
    length?: number
    /** 是否自动聚焦 */
    isFocus?: boolean
    /** 是否禁用 */
    isDisabled?: boolean
    /** 是否只读 */
    isReadonly?: boolean
    /** 尺寸 */
    size?: CodeSize
    /** 显示类型：方框/底线/下划线 */
    type?: CodeType
    /** 输入时是否遮罩（显示为圆点） */
    isMask?: boolean
    /** 格子间距，单位 rpx */
    gap?: number
    /** 表单字段名 */
    name?: string
    /** 键盘类型 */
    keyboard?: CodeKeyboard
    /** 是否显示光标闪烁动画 */
    isCursor?: boolean
  }>(),
  {
    modelValue: '',
    length: 4,
    isFocus: true,
    isDisabled: false,
    isReadonly: false,
    size: 'default',
    type: 'box',
    isMask: false,
    gap: 10,
    name: '',
    keyboard: 'number',
    isCursor: false
  }
)

/** ---------- emits ---------- */
const emit = defineEmits<{
  /** 值变化时触发 */
  (e: 'onChange', value: string): void
  /** 输入完成时触发（达到指定长度） */
  (e: 'onComplete', value: string): void
  /** 聚焦时触发 */
  (e: 'onFocus'): void
  /** 失焦时触发 */
  (e: 'onBlur'): void
  /** v-model 更新 */
  (e: 'update:modelValue', value: string): void
}>()

/** ---------- inject ---------- */
const formContext = inject<FormContext | null>(formKey, null)

/** ---------- refs ---------- */
const inputRef = ref<Record<string, unknown> | null>(null)
const isFocused = ref(false)
/** 非 H5 端通过切换此 ref 来重新触发 input 聚焦 */
const needFocus = ref(props.isFocus)

/** ---------- computed ---------- */
/** 实际禁用状态（考虑 Form 联动） */
const mergedDisabled = computed(() => {
  return props.isDisabled || formContext?.props?.isDisabled || false
})

/** 实际只读状态（考虑 Form 联动） */
const mergedReadonly = computed(() => {
  return props.isReadonly || formContext?.props?.isReadonly || false
})

/** 实际尺寸（优先本地 > Form > default） */
const mergedSize = computed(() => {
  const s = props.size || formContext?.props?.size || 'default'
  return s === 'small' || s === 'large' ? s : 'default'
})

/** 实际显示类型（非法值回退为 box） */
const mergedType = computed(() => {
  const t = props.type
  return t === 'line' || t === 'bottom' ? t : 'box'
})

/** input 的 type 属性 */
const inputType = computed(() => {
  return props.keyboard === 'number' ? 'number' : 'text'
})

/**
 * 规范化后的验证码长度
 * @description 非有限数或小于 1 时回退为 4，小数向下取整
 */
const normalizedLength = computed(() => {
  const n = Number(props.length)
  if (!Number.isFinite(n) || n < 1) return 4
  return Math.floor(n)
})

/**
 * 规范化后的绑定值
 * @description null / undefined 视为空串，数字转为字符串（NaN 视为空串），数组按元素拼接，其他类型视为空串，并截断到验证码长度
 */
const normalizedValue = computed(() => {
  const v = props.modelValue as unknown
  let s: string
  if (v == null) s = ''
  else if (typeof v === 'string') s = v
  else if (typeof v === 'number') s = Number.isNaN(v) ? '' : String(v)
  else if (Array.isArray(v)) s = v.filter((x) => x != null).join('')
  else s = ''
  if (props.keyboard === 'number') s = s.replace(/[^0-9]/g, '')
  return s.slice(0, normalizedLength.value)
})

/** 规范化后的格子间距（非有限数或负数时回退为 10） */
const normalizedGap = computed(() => {
  const n = Number(props.gap)
  if (!Number.isFinite(n) || n < 0) return 10
  return n
})

/** 容器 tabindex：禁用时移出 Tab 顺序 */
const containerTabindex = computed(() => (mergedDisabled.value ? -1 : 0))

/** 隐藏 input 不单独进入 Tab 顺序，由容器统一接收焦点 */
const inputTabindex = -1

/** 当前值的字符数组 */
const chars = computed(() => {
  const val = normalizedValue.value
  const result: string[] = []
  for (let i = 0; i < normalizedLength.value; i++) {
    result.push(val[i] || '')
  }
  return result
})

/** 当前光标位置（下一个待输入的位置） */
const cursorIndex = computed(() => {
  const val = normalizedValue.value
  if (val.length >= normalizedLength.value) return -1
  return val.length
})

/** 组件样式类 */
const codeClasses = computed(() => {
  const classes: string[] = [`see-code--${mergedSize.value}`, `see-code--${mergedType.value}`]
  if (mergedDisabled.value) classes.push('is-disabled')
  if (mergedReadonly.value) classes.push('is-readonly')
  if (isFocused.value) classes.push('is-focused')
  return classes.join(' ')
})

/** 组件整体样式 */
const codeStyle = computed(() => {
  return {
    gap: `${normalizedGap.value}rpx`
  }
})

/** ---------- methods ---------- */
/**
 * @title 获取单元格样式类
 * @param index 单元格索引
 */
function getCellClasses(index: number): string {
  const classes: string[] = []
  const val = normalizedValue.value

  if (val[index]) {
    classes.push('is-filled')
  }
  if (cursorIndex.value === index && isFocused.value) {
    classes.push('is-active')
  }
  if (mergedDisabled.value) {
    classes.push('is-disabled')
  }
  if (mergedReadonly.value) {
    classes.push('is-readonly')
  }

  return classes.join(' ')
}

/**
 * @title 是否显示光标
 * @param index 单元格索引
 */
function shouldShowCursor(index: number): boolean {
  return props.isCursor && isFocused.value && cursorIndex.value === index
}

/**
 * @title 处理输入事件
 * @description 截取到指定长度，更新 v-model，触发 onChange / onComplete
 */
function handleInput(e: any) {
  if (mergedDisabled.value || mergedReadonly.value) return

  let value = String(e.detail?.value ?? e.target?.value ?? '')

  // 非数字键盘时，过滤非法字符（仅保留字母数字）
  if (props.keyboard === 'number') {
    value = value.replace(/[^0-9]/g, '')
  }

  // 截取到指定长度
  value = value.slice(0, normalizedLength.value)

  // 更新 v-model
  emit('update:modelValue', value)
  emit('onChange', value)

  // 判断是否输入完成
  if (value.length === normalizedLength.value) {
    emit('onComplete', value)
  }
}

/**
 * @title 处理粘贴事件
 * @description 将粘贴内容截取到指定长度并更新
 */
function handlePaste(e: { clipboardData?: { getData: (type: string) => string } | null; detail?: { value: string; text?: string } }) {
  if (mergedDisabled.value || mergedReadonly.value) return

  let pasted = (e.clipboardData?.getData('text') || '').trim()
  // #ifndef H5
  pasted = (e.detail?.value || e.detail?.text || '').trim()
  // #endif

  if (!pasted) return

  let value = props.keyboard === 'number' ? pasted.replace(/[^0-9]/g, '') : pasted
  value = value.slice(0, normalizedLength.value)

  // 合并已有值（保留已输入的，用粘贴内容填充剩余位置）
  const existing = normalizedValue.value
  const merged = (existing + value).slice(0, normalizedLength.value)

  emit('update:modelValue', merged)
  emit('onChange', merged)

  if (merged.length === normalizedLength.value) {
    emit('onComplete', merged)
  }
}

/**
 * @title 处理聚焦事件
 */
function handleFocus() {
  if (mergedDisabled.value) return
  isFocused.value = true
  emit('onFocus')
}

/**
 * @title 处理失焦事件
 */
function handleBlur() {
  isFocused.value = false
  emit('onBlur')
}

/** 容器获得焦点时把焦点交给隐藏 input（来自内部 input 的冒泡焦点不重复处理） */
function handleContainerFocus(e?: FocusEvent) {
  if (mergedDisabled.value || mergedReadonly.value) return
  const target = e?.target as unknown
  if (target && e && target !== e.currentTarget) return
  focusInput()
}

/** 更新值并触发 onChange */
function updateValue(next: string) {
  emit('update:modelValue', next)
  emit('onChange', next)
}

/**
 * @title 容器键盘处理（H5）
 * @description Backspace 删除最后一位（焦点在内部 input 时交给原生处理，避免重复删除），Escape 或 Delete 清空；禁用或只读时忽略
 */
function handleKeydown(e: KeyboardEvent) {
  // #ifdef H5
  if (mergedDisabled.value || mergedReadonly.value) return
  const target = e.target as HTMLElement | null
  const fromInput = !!target && (target as unknown) !== e.currentTarget && target.tagName === 'INPUT'
  const current = normalizedValue.value
  if (e.key === 'Backspace') {
    if (fromInput) return
    e.preventDefault?.()
    if (!current.length) return
    updateValue(current.slice(0, -1))
    return
  }
  if (e.key === 'Escape' || e.key === 'Delete') {
    if (!current.length) return
    e.preventDefault?.()
    if (e.repeat) return
    updateValue('')
  }
  // #endif
}

/**
 * @title 点击容器时聚焦 input
 */
function handleContainerClick() {
  if (mergedDisabled.value || mergedReadonly.value) return
  focusInput()
}

/**
 * @title 点击单元格时聚焦 input
 * @param index 单元格索引
 */
function handleCellClick(_index: number) {
  if (mergedDisabled.value || mergedReadonly.value) return
  focusInput()
}

/**
 * @title 聚焦隐藏 input
 */
function focusInput() {
  if (mergedDisabled.value || mergedReadonly.value) return
  isFocused.value = true
  // #ifdef H5
  nextTick(() => {
    const inputInst = inputRef.value as { $el?: HTMLElement } | HTMLInputElement | null | undefined
    const el =
      (inputInst && '$el' in inputInst ? (inputInst.$el?.querySelector?.('input') as HTMLInputElement | undefined) : undefined) ||
      (inputInst as HTMLInputElement | null | undefined)
    if (el && typeof el.focus === 'function') {
      el.focus()
    }
  })
  // #endif
  // #ifndef H5
  // 小程序端通过切换 needFocus 来重新触发聚焦
  needFocus.value = false
  nextTick(() => {
    needFocus.value = true
  })
  // #endif
}

/** ---------- cleanup ---------- */
/** 组件卸载时重置聚焦状态，防止内存泄漏 */
onBeforeUnmount(() => {
  isFocused.value = false
})

/** ---------- expose ---------- */
defineExpose({
  /** 聚焦输入框 */
  focus: focusInput,
  /** 获取当前值 */
  getValue: () => normalizedValue.value,
  /** 是否禁用 */
  isDisabled: () => mergedDisabled.value
} satisfies SeeCodeInstance)
</script>

<style lang="scss" scoped>
.see-code {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;

  /* ---------- 隐藏的原生 input ---------- */
  &__hidden-input {
    position: absolute;
    left: -200%;
    top: 0;
    width: 10rpx;
    height: 100%;
    opacity: 0;
    z-index: -1;
    pointer-events: none;
  }

  /* ---------- 单元格基础 ---------- */
  &__cell {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease;
    overflow: hidden;
  }

  /* ---------- 遮罩圆点 ---------- */
  &__dot {
    width: 24rpx;
    height: 24rpx;
    border-radius: 50%;
    background-color: var(--see-main-color);
  }

  /* ---------- 文字 ---------- */
  &__text {
    color: var(--see-main-color);
    line-height: 1;
  }

  /* ---------- 光标 ---------- */
  &__cursor {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 4rpx;
    height: 40%;
    border-radius: 2rpx;
    background-color: var(--see-primary);
    animation: see-code-cursor-blink 1s step-end infinite;
  }

  @keyframes see-code-cursor-blink {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0;
    }
  }

  /* ========================================================
   * 尺寸变体 - small
   * ======================================================== */
  &--small {
    .see-code__cell {
      width: 80rpx;
      height: 80rpx;
    }

    .see-code__text {
      font-size: 40rpx;
    }

    .see-code__dot {
      width: 20rpx;
      height: 20rpx;
    }

    .see-code__cursor {
      width: 3rpx;
    }
  }

  /* ========================================================
   * 尺寸变体 - default
   * ======================================================== */
  &--default {
    .see-code__cell {
      width: 100rpx;
      height: 100rpx;
    }

    .see-code__text {
      font-size: 48rpx;
    }

    .see-code__dot {
      width: 24rpx;
      height: 24rpx;
    }

    .see-code__cursor {
      width: 4rpx;
    }
  }

  /* ========================================================
   * 尺寸变体 - large
   * ======================================================== */
  &--large {
    .see-code__cell {
      width: 120rpx;
      height: 120rpx;
    }

    .see-code__text {
      font-size: 56rpx;
    }

    .see-code__dot {
      width: 28rpx;
      height: 28rpx;
    }

    .see-code__cursor {
      width: 5rpx;
    }
  }

  /* ========================================================
   * 显示类型 - box（方框）
   * ======================================================== */
  &--box {
    .see-code__cell {
      border: 2rpx solid var(--see-border-color);
      border-radius: 12rpx;
      background-color: var(--see-bg-color, #ffffff);

      &.is-active {
        border-color: var(--see-primary);
        box-shadow: 0 0 0 2rpx var(--see-primary-light);
      }

      &.is-filled {
        border-color: var(--see-primary);
      }
    }
  }

  /* ========================================================
   * 显示类型 - line（底线）
   * ======================================================== */
  &--line {
    .see-code__cell {
      border: none;
      border-bottom: 4rpx solid var(--see-border-color);
      border-radius: 0;
      background-color: transparent;

      &.is-active {
        border-bottom-color: var(--see-primary);
      }

      &.is-filled {
        border-bottom-color: var(--see-primary);
      }
    }
  }

  /* ========================================================
   * 显示类型 - bottom（下划线）
   * ======================================================== */
  &--bottom {
    .see-code__cell {
      border: 2rpx solid var(--see-border-color);
      border-bottom: 6rpx solid var(--see-border-color);
      border-radius: 12rpx 12rpx 0 0;
      background-color: var(--see-bg-color, #ffffff);

      &.is-active {
        border-color: var(--see-primary);
        border-bottom-color: var(--see-primary);
      }

      &.is-filled {
        border-color: var(--see-primary);
        border-bottom-color: var(--see-primary);
      }
    }
  }

  /* ---------- 禁用状态 ---------- */
  &.is-disabled {
    .see-code__cell {
      opacity: 0.5;
      cursor: not-allowed;
      background-color: var(--see-info-disabled, #ebeef5);
    }

    .see-code__text {
      color: var(--see-tips-color);
    }

    .see-code__dot {
      background-color: var(--see-tips-color);
    }
  }

  /* ---------- 只读状态 ---------- */
  &.is-readonly {
    cursor: default;

    .see-code__cell {
      cursor: default;
    }
  }
}
</style>
