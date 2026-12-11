<template>
  <view class="see-password-input" role="group" :aria-label="resolvedAriaLabel">
    <see-code
      ref="codeRef"
      :model-value="modelValue"
      :length="length"
      :is-focus="isFocus"
      :is-disabled="isDisabled"
      :is-readonly="isReadonly"
      :size="size"
      :type="type"
      :is-mask="isMask"
      :gap="gap"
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
import { computed, ref } from 'vue'
import SeeCode from '../see-code/see-code.vue'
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

const onUpdate = (v: string) => emit('update:modelValue', v)

defineExpose({
  focus: () => codeRef.value?.focus?.(),
  getValue: () => codeRef.value?.getValue?.() ?? props.modelValue
})
</script>

<style lang="scss" scoped>
.see-password-input {
  width: 100%;
}
</style>
