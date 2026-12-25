<template>
  <view
    class="see-password-input"
    role="group"
    :aria-label="resolvedAriaLabel"
    :aria-disabled="mergedDisabled ? 'true' : 'false'"
    :aria-readonly="mergedReadonly ? 'true' : 'false'"
    :tabindex="mergedDisabled ? -1 : 0"
    @focus="handleFocus"
    @keydown="handleKeydown"
  >
    <see-code
      ref="codeRef"
      :model-value="normalizedValue"
      :length="normalizedLength"
      :is-focus="isFocus"
      :is-disabled="isDisabled"
      :is-readonly="isReadonly"
      :size="size"
      :type="type"
      :is-mask="isMask"
      :gap="normalizedGap"
      :is-cursor="isCursor"
      keyboard="number"
      @update:model-value="onUpdate"
      @on-change="(v: string) => emit('onChange', v)"
      @on-complete="(v: string) => emit('onComplete', v)"
      @on-focus="emit('onFocus')"
      @on-blur="emit('onBlur')"
    />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeePasswordInput 密码输入框
 * @description 基于 SeeCode 的密码输入薄封装，默认遮罩与数字键盘。
 * @tutorial https://www.seeuui.cn/components/password-input/
 */
import { computed, inject, ref } from 'vue'
import SeeCode from '../see-code/see-code.vue'
import { formKey } from '../../utils/shared/form-keys'
import type { FormContext } from '../../utils/shared/form-types'
import type { SeePasswordInputProps, SeePasswordInputEmits } from './type'

defineOptions({ name: 'SeePasswordInput' })

const props = withDefaults(defineProps<SeePasswordInputProps>(), {
  modelValue: '',
  length: 6,
  isFocus: false,
  isDisabled: false,
  isReadonly: false,
  size: 'default',
  type: 'box',
  isMask: true,
  gap: 16,
  isCursor: true,
  ariaLabel: ''
})

const emit = defineEmits<SeePasswordInputEmits>()

const codeRef = ref<{ focus?: () => void; getValue?: () => string } | null>(null)

const resolvedAriaLabel = computed(() => props.ariaLabel || '密码输入')

/** 注入 Form 上下文（用于继承 Form 级别的禁用 / 只读） */
const formContext = inject<FormContext | null>(formKey, null)

/** 实际禁用状态（组件自身 + Form 联动） */
const mergedDisabled = computed(() => props.isDisabled || !!formContext?.props?.isDisabled)

/** 实际只读状态（组件自身 + Form 联动） */
const mergedReadonly = computed(() => props.isReadonly || !!formContext?.props?.isReadonly)

/**
 * 规范化后的密码长度
 * @description 非有限数或小于 1 时回退为 6，小数向下取整
 */
const normalizedLength = computed(() => {
  const n = Number(props.length)
  if (!Number.isFinite(n) || n < 1) return 6
  return Math.floor(n)
})

/** 规范化后的格子间距（非有限数或负数时回退为 16） */
const normalizedGap = computed(() => {
  const n = Number(props.gap)
  if (!Number.isFinite(n) || n < 0) return 16
  return n
})

/**
 * 规范化后的绑定值
 * @description null / undefined 视为空串，数字转为字符串，数组按元素拼接，其他类型视为空串，并截断到密码长度
 */
const normalizedValue = computed(() => {
  const v = props.modelValue as unknown
  let s: string
  if (v == null) s = ''
  else if (typeof v === 'string') s = v
  else if (typeof v === 'number') s = Number.isNaN(v) ? '' : String(v)
  else if (Array.isArray(v)) s = v.filter((x) => x != null).join('')
  else s = ''
  return s.slice(0, normalizedLength.value)
})

const onUpdate = (v: string) => emit('update:modelValue', v)

/** 容器获得焦点时把焦点交给内部输入框 */
const handleFocus = () => {
  if (mergedDisabled.value || mergedReadonly.value) return
  codeRef.value?.focus?.()
}

/**
 * @title 容器键盘处理（H5）
 * @description Backspace 删除最后一位，Escape 清空，Delete 清空；禁用或只读时忽略
 */
const handleKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (mergedDisabled.value || mergedReadonly.value) return
  // 内部原生 input 获得焦点时由其自身处理按键，避免重复删除
  const target = e.target as HTMLElement | null
  if (target && target !== e.currentTarget && target.tagName === 'INPUT') return
  const current = normalizedValue.value
  if (e.key === 'Backspace') {
    e.preventDefault?.()
    if (e.repeat && current.length === 0) return
    if (!current.length) return
    const next = current.slice(0, -1)
    emit('update:modelValue', next)
    emit('onChange', next)
    return
  }
  if (e.key === 'Escape' || e.key === 'Delete') {
    e.preventDefault?.()
    if (e.repeat || !current.length) return
    emit('update:modelValue', '')
    emit('onChange', '')
  }
  // #endif
}

defineExpose({
  focus: () => codeRef.value?.focus?.(),
  getValue: () => normalizedValue.value
})
</script>

<style lang="scss" scoped>
.see-password-input {
  width: 100%;
}
</style>
