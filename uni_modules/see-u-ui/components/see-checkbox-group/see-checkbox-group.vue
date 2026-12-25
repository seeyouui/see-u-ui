<template>
  <view class="see-checkbox-group" :class="groupClasses" role="group">
    <slot></slot>
  </view>
</template>

<script lang="ts" setup>
/**
 * CheckboxGroup 复选框组
 * @description 管理多个 Checkbox 的容器组件
 * @tutorial https://www.seeuui.cn/components/checkbox/
 *
 * @property {Array}                       modelValue      绑定值数组（v-model）
 * @property {Boolean}                     isDisabled      是否禁用整组
 * @property {Boolean}                     isReadonly      是否只读整组
 * @property {Number}                      max             最多可选数量
 * @property {Number}                      min             最少可选数量
 * @property {'small' | 'default' | 'large'} size         尺寸
 * @property {Boolean}                     isBorder        是否显示边框
 * @property {Boolean}                     isInline        是否行内排列
 * @property {String}                      checkedColor    选中时颜色
 * @property {String}                      name            表单字段名
 */
import { computed, inject, provide, reactive, toRef } from 'vue'
import { formKey, checkboxGroupKey } from '../../utils/shared/form-keys'
import type { CheckboxSize, CheckboxGroupContext } from '../see-checkbox/type'

defineOptions({ name: 'SeeCheckboxGroup' })

/** ---------- props ---------- */
const props = withDefaults(
  defineProps<{
    /** 绑定值数组（v-model） */
    modelValue?: (string | number | boolean)[]
    /** 是否禁用整组 */
    isDisabled?: boolean
    /** 是否只读整组 */
    isReadonly?: boolean
    /** 最多可选数量 */
    max?: number
    /** 最少可选数量 */
    min?: number
    /** 尺寸 */
    size?: CheckboxSize
    /** 是否显示边框 */
    isBorder?: boolean
    /** 是否行内排列 */
    isInline?: boolean
    /** 选中时颜色 */
    checkedColor?: string
    /** 表单字段名 */
    name?: string
  }>(),
  {
    modelValue: () => [],
    isDisabled: false,
    isReadonly: false,
    max: 0,
    min: 0,
    size: 'default',
    isBorder: false,
    isInline: false,
    checkedColor: '',
    name: ''
  }
)

/** ---------- emits ---------- */
const emit = defineEmits<{
  /** 值变化时触发 */
  (e: 'onChange', values: (string | number | boolean)[]): void
  /** v-model 更新 */
  (e: 'update:modelValue', values: (string | number | boolean)[]): void
}>()

/** ---------- inject ---------- */
const formContext = inject(formKey, null)

/** ---------- state ---------- */
type Label = string | number | boolean

/** 已注册的子 Checkbox label 列表（按注册顺序，重复 label 只记录一次） */
const registeredLabels: Label[] = []
/** 每个 label 的注册次数，避免重复 label 的某个实例卸载时误删仍存在的 label */
const registerCounts = new Map<Label, number>()

/** 当前绑定值的数组形式：非数组（null / undefined / 单个值）时归一化，避免 includes 抛错 */
const currentValues = computed<Label[]>(() => {
  const value = props.modelValue as unknown
  if (Array.isArray(value)) return value as Label[]
  if (value === undefined || value === null || value === '') return []
  return [value as Label]
})

/** 已注册且处于选中状态的 label（registeredLabels 非响应式，按调用时读取） */
const checkedRegistered = () => registeredLabels.filter((label) => currentValues.value.includes(label))

const sameValues = (a: Label[], b: Label[]) => a.length === b.length && a.every((v, i) => v === b[i])

const emitValues = (values: Label[]) => {
  if (sameValues(values, currentValues.value)) return
  emit('update:modelValue', values)
  emit('onChange', values)
}

/** ---------- computed ---------- */
/** 实际禁用状态（考虑 Form 联动） */
const mergedDisabled = computed(() => {
  return props.isDisabled || formContext?.props?.isDisabled || false
})

/** 实际只读状态（考虑 Form 联动） */
const mergedReadonly = computed(() => {
  return props.isReadonly || formContext?.props?.isReadonly || false
})

/** 实际尺寸（考虑 Form 联动） */
const mergedSize = computed(() => {
  return props.size || formContext?.props?.size || 'default'
})

/** 分组样式类 */
const groupClasses = computed(() => {
  const classes: string[] = [`see-checkbox-group--${mergedSize.value}`]
  if (props.isInline) classes.push('is-inline')
  if (mergedDisabled.value) classes.push('is-disabled')
  return classes.join(' ')
})

/** ---------- methods ---------- */
/**
 * @title 注册子 Checkbox
 * @description 记录已注册的子 Checkbox label
 */
const register = (label: Label) => {
  registerCounts.set(label, (registerCounts.get(label) || 0) + 1)
  if (!registeredLabels.includes(label)) {
    registeredLabels.push(label)
  }
}

/**
 * @title 注销子 Checkbox
 * @description 移除已注销的子 Checkbox label
 */
const unregister = (label: Label) => {
  const count = registerCounts.get(label) || 0
  if (count > 1) {
    registerCounts.set(label, count - 1)
    return
  }
  registerCounts.delete(label)
  const index = registeredLabels.indexOf(label)
  if (index > -1) {
    registeredLabels.splice(index, 1)
  }
}

/**
 * @title 切换选中状态
 * @description 处理子 Checkbox 的选中状态切换
 */
const toggle = (label: Label) => {
  if (mergedDisabled.value || mergedReadonly.value) return

  const nextValues = [...currentValues.value]
  const index = nextValues.indexOf(label)

  if (index > -1) {
    // 当前已选中，需要取消
    // 检查最少选择限制
    if (props.min > 0 && nextValues.length <= props.min) {
      return
    }
    nextValues.splice(index, 1)
  } else {
    // 当前未选中，需要选中
    // 检查最多选择限制
    if (props.max > 0 && nextValues.length >= props.max) {
      return
    }
    nextValues.push(label)
  }

  emitValues(nextValues)
}

/** ---------- provide ---------- */
const groupContext: CheckboxGroupContext = reactive({
  modelValue: currentValues,
  isDisabled: mergedDisabled,
  isReadonly: mergedReadonly,
  max: toRef(props, 'max'),
  min: toRef(props, 'min'),
  size: mergedSize,
  isBorder: toRef(props, 'isBorder'),
  checkedColor: toRef(props, 'checkedColor'),
  register,
  unregister,
  toggle
})

provide(checkboxGroupKey, groupContext)

/** ---------- expose ---------- */
defineExpose({
  /** 获取所有已注册的 label */
  getRegisteredLabels: () => [...registeredLabels],
  /** 获取当前选中的值 */
  getCheckedValues: () => [...currentValues.value],
  /**
   * 全选
   * 受 max 限制时，优先保留已选中的项，再按注册顺序补足到 max 个；
   * 未注册但仍在绑定值中的项（如外部写入的值）保持不变
   */
  checkAll: () => {
    if (mergedDisabled.value || mergedReadonly.value) return
    const values = currentValues.value
    const extras = values.filter((v) => !registeredLabels.includes(v))
    let picked = registeredLabels.filter((label) => values.includes(label))
    for (const label of registeredLabels) {
      if (props.max > 0 && picked.length + extras.length >= props.max) break
      if (!picked.includes(label)) picked.push(label)
    }
    // 按注册顺序输出，保持结果稳定
    picked = registeredLabels.filter((label) => picked.includes(label))
    emitValues([...extras, ...picked])
  },
  /**
   * 取消全选
   * 受 min 限制时，保留前 min 个已选中的项
   */
  uncheckAll: () => {
    if (mergedDisabled.value || mergedReadonly.value) return
    const values = currentValues.value
    emitValues(props.min > 0 ? values.slice(0, props.min) : [])
  },
  /** 是否全选（只统计已注册的子项） */
  isAllChecked: () => {
    return registeredLabels.length > 0 && checkedRegistered().length === registeredLabels.length
  },
  /** 是否半选（只统计已注册的子项） */
  isIndeterminate: () => {
    const checkedCount = checkedRegistered().length
    return checkedCount > 0 && checkedCount < registeredLabels.length
  }
})
</script>

<style lang="scss" scoped>
.see-checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 16rpx;

  /* ---------- 尺寸 ---------- */
  &--small {
    gap: 12rpx;
  }

  &--default {
    gap: 16rpx;
  }

  &--large {
    gap: 20rpx;
  }

  /* ---------- 行内排列 ---------- */
  &.is-inline {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 24rpx;

    &.see-checkbox-group--small {
      gap: 16rpx;
    }

    &.see-checkbox-group--large {
      gap: 32rpx;
    }
  }

  /* ---------- 禁用状态 ---------- */
  &.is-disabled {
    opacity: 0.5;
    pointer-events: none;
  }
}
</style>
