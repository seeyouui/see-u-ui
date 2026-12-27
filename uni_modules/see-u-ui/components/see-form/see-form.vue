<template>
  <view class="see-form" :class="formClasses" role="form">
    <slot></slot>
  </view>
</template>

<script lang="ts" setup>
/**
 * Form 表单
 * @description 用于数据收集、校验和提交，由 FormItem 组成表单项
 * @tutorial https://www.seeuui.cn/components/form/
 */
import { computed, watch, onBeforeUnmount } from 'vue'
import { useForm } from '../../utils/hooks/useForm'
import { discardFieldIndex, indexComponentFields } from '../../utils/shared/field-registration'
import type { SeeFormProps, FormInstance, ValidateResult } from './type'

defineOptions({ name: 'SeeForm' })

/** ---------- emits ---------- */
const emit = defineEmits<{
  /** 全表单校验完成后触发 */
  (e: 'validate', result: ValidateResult): void
}>()

/** ---------- props ---------- */
const props = withDefaults(defineProps<SeeFormProps>(), {
  rules: () => ({}),
  labelPosition: 'right',
  labelWidth: 'auto',
  isDisabled: false,
  isReadonly: false,
  isRequiredAsterisk: true,
  isShowMessage: true,
  isInline: false,
  size: 'default'
})

function setupForm() {
  const { fields, ...form } = useForm(props)
  const { addField } = form.formContext
  indexComponentFields(addField, fields)
  onBeforeUnmount(() => {
    discardFieldIndex(addField)
    fields.value = []
  })
  return form
}

const { validate: runValidate, formContext, ...methods } = setupForm()

// 字段自行跟踪响应式值。只同步顶层引用，避免每次输入遍历整个表单。
watch(
  () => ({ ...props }),
  ({ model, rules, ...settings }) => {
    formContext.model = model
    formContext.rules = rules || {}
    Object.assign(formContext.props, settings)
  }
)

/** ---------- computed ---------- */

/** 表单 CSS 类 */
const formClasses = computed(() => {
  const classes: string[] = [`see-form--${props.size}`]
  if (props.isInline) classes.push('see-form--inline')
  classes.push(`see-form--label-${props.labelPosition}`)
  return classes
})

/** 仅全量校验触发 validate 事件。 */
const validate = async (): Promise<ValidateResult> => {
  const result = await runValidate()
  emit('validate', result)
  return result
}

defineExpose<FormInstance>({ validate, ...methods })
</script>

<style lang="scss" scoped>
/* ---------- CSS 变量 ---------- */
.see-form {
  --form-label-font-size: 28rpx;
  --form-label-color: var(--see-content-color, #333333);
  --form-label-width: auto;
  --form-item-gap: 32rpx;
  --form-error-font-size: 24rpx;
  --form-error-color: var(--see-error, #e43d33);
  --form-required-color: var(--see-error, #e43d33);
  --form-star-margin: 4rpx;
}

/* ---------- 基础布局 ---------- */
.see-form {
  width: 100%;
}

/* ---------- 行内模式 ---------- */
.see-form--inline {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 0 var(--form-item-gap);

  :deep(.see-form-item) {
    margin-bottom: 0;
  }
}
</style>
