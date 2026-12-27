/**
 * useForm - 表单管理 Hook
 * @description 提供表单级别的数据管理、校验、重置等功能
 * @tutorial https://www.seeuui.cn/components/form/
 */
import { ref, provide, reactive, toRaw } from 'vue'
import type { FormRule, FormItemInstance, FormContext, ValidateResult } from '../../shared/form-types'
import { formKey } from '../../shared/form-keys'
import { discardFieldIndex } from '../../shared/field-registration'
import { sameFieldInput, validateForm } from '../../shared/validate'

export interface UseFormOptions {
  /** 表单数据模型 */
  model: Record<string, unknown>
  /** 校验规则 */
  rules?: Record<string, FormRule | FormRule[]>
  /** 标签位置 */
  labelPosition?: 'left' | 'right' | 'top'
  /** 标签宽度 */
  labelWidth?: string | number
  /** 是否禁用 */
  isDisabled?: boolean
  /** 是否只读 */
  isReadonly?: boolean
  /** 是否显示必填星号 */
  isRequiredAsterisk?: boolean
  /** 是否显示校验错误信息 */
  isShowMessage?: boolean
  /** 是否行内模式 */
  isInline?: boolean
  /** 尺寸 */
  size?: 'small' | 'default' | 'large'
}

export function useForm(options: UseFormOptions) {
  /** 保持 useForm 返回的字段列表可变，调用方可以替换数组或直接修改字段名。 */
  const fields = ref<FormItemInstance[]>([])

  /** 深拷贝值（带错误保护） */
  function deepCopy<T>(value: T): T {
    try {
      return JSON.parse(JSON.stringify(value))
    } catch (e) {
      console.warn('[SeeForm] Deep copy failed, returning reference.', e)
      return value
    }
  }

  /** 保存原始数据（用于 reset） */
  const initialValues = deepCopy(toRaw(options.model))

  /** 添加字段 */
  const addField = (field: FormItemInstance) => {
    discardFieldIndex(addField)
    if (field.field && !fields.value.find((f) => f.field === field.field)) {
      fields.value.push(field)
    }
  }

  /** 移除字段 */
  const removeField = (field: FormItemInstance) => {
    discardFieldIndex(addField)
    const index = fields.value.findIndex((f) => f.field === field.field)
    if (index > -1) {
      fields.value.splice(index, 1)
    }
  }

  /** 获取字段的校验规则 */
  const getRules = (field: string): FormRule[] => {
    const rules = options.rules?.[field]
    if (!rules) return []
    return Array.isArray(rules) ? rules : [rules]
  }

  /** 创建 FormContext 并 provide */
  const formContext: FormContext = reactive({
    model: options.model,
    rules: options.rules || {},
    props: {
      labelPosition: options.labelPosition,
      labelWidth: options.labelWidth,
      isDisabled: options.isDisabled,
      isReadonly: options.isReadonly,
      isRequiredAsterisk: options.isRequiredAsterisk,
      isShowMessage: options.isShowMessage,
      isInline: options.isInline,
      size: options.size
    },
    addField,
    removeField,
    getRules
  })

  provide(formKey, formContext)

  const fieldNames = (target: string | string[]) => (Array.isArray(target) ? target : [target])

  /** 按完成顺序保留首条错误，重复目标仍逐次校验并完整返回结果。 */
  const runValidation = async (targets?: string[]): Promise<ValidateResult> => {
    const { model, rules } = formContext
    const result = await validateForm(options.model, options.rules || {}, targets)
    const firstError = new Map<string, string>()
    for (const { field, message } of result.errors) {
      if (!firstError.has(field)) firstError.set(field, message)
    }
    const requested = targets && new Set(targets)
    fields.value.forEach((field) => {
      const name = field.field
      // 全量校验不标记无规则字段，局部校验只更新请求的字段。
      if (requested ? !requested.has(name) : !getRules(name).length) return
      if (!sameFieldInput(formContext, name, model, rules)) return
      const message = firstError.get(name)
      field.validateStatus = message === undefined ? 'success' : 'error'
      field.validateMessage = message ?? ''
    })
    return result
  }

  const validate = () => runValidation()
  const validateField = (target: string | string[]) => runValidation(fieldNames(target))

  /** 重置表单 */
  const resetFields = (targetFields?: string | string[]) => {
    const fieldList = targetFields ? fieldNames(targetFields) : Object.keys(initialValues)

    fieldList.forEach((field) => {
      if (field in initialValues) {
        options.model[field] = deepCopy(initialValues[field])
      }
    })

    // 清除校验状态
    clearValidate(targetFields)
  }

  /** 清除校验状态 */
  const clearValidate = (targetFields?: string | string[]) => {
    const requested = targetFields ? new Set(fieldNames(targetFields)) : undefined

    fields.value.forEach((field) => {
      if (!requested || requested.has(field.field)) {
        field.validateStatus = ''
        field.validateMessage = ''
      }
    })
  }

  /** 转义 CSS 选择器中的特殊字符，防止注入 */
  function escapeCSSSelector(str: string): string {
    return str.replace(/["\]\\]/g, '\\$&')
  }

  /** 滚动到指定字段 */
  const scrollToField = (field: string) => {
    // #ifdef H5
    const el = document.querySelector(`[data-field="${escapeCSSSelector(field)}"]`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    // #endif

    // #ifndef H5
    // 小程序/App 端使用 uni.createSelectorQuery
    // 注意：需要在组件中设置 data-field 属性
    // #endif
  }

  /** 获取表单数据 */
  const getFieldsValue = (): Record<string, unknown> => {
    return deepCopy(toRaw(options.model))
  }

  /** 设置表单数据 */
  const setFieldsValue = (values: Record<string, unknown>) => {
    Object.keys(values).forEach((key) => {
      if (key in options.model) {
        options.model[key] = values[key]
      }
    })
  }

  return {
    validate,
    validateField,
    resetFields,
    clearValidate,
    scrollToField,
    getFieldsValue,
    setFieldsValue,
    fields,
    formContext
  }
}
