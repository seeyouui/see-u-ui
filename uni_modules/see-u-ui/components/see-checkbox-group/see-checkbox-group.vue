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
import { computed, inject, isReactive, onMounted, provide, reactive, toRaw, toRef } from 'vue'
import { formKey, checkboxGroupKey } from '../../utils/shared/form-keys'
import type { CheckboxGroupProps, CheckboxGroupContext } from '../see-checkbox/type'

defineOptions({ name: 'SeeCheckboxGroup' })

/** ---------- props ---------- */
const props = withDefaults(defineProps<CheckboxGroupProps>(), {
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
})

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

/** 按首次注册顺序计数，保留原值以免 Map 将 -0 转成 +0。 */
const registered = new Map<Label, { label: Label; count: number }>()

/** 当前绑定值的数组形式：非数组（null / undefined / 单个值）时归一化，避免 includes 抛错 */
const currentValues = computed<Label[]>(() => {
  const value = props.modelValue as unknown
  if (Array.isArray(value)) return value as Label[]
  if (value === undefined || value === null || value === '') return []
  return [value as Label]
})

/** 首次渲染和响应式更新共享索引。之后新增、改名的子项也要读到直接写入原数组的值。 */
let mounted = false
onMounted(() => {
  mounted = true
})
const hasValue = computed(() => {
  const values = currentValues.value
  if (!isReactive(values)) return
  const index = new Set(values)
  return (label: Label, newLabel = false) => (mounted && newLabel ? toRaw(values).includes(label) : index.has(label))
})

/** 暴露的方法每次按最新绑定值与注册状态统计。 */
const checkedCount = (selected = new Set(currentValues.value)) => {
  let count = 0
  for (const label of registered.keys()) {
    if (selected.has(label)) count++
  }
  return count
}

const sameLabel = (a: Label, b: Label) => a === b || (Number.isNaN(a) && Number.isNaN(b))

const emitValues = (values: Label[]) => {
  const current = currentValues.value
  if (values.length === current.length && values.every((v, i) => sameLabel(v, current[i]))) return
  emit('update:modelValue', values)
  emit('onChange', values)
}

/** ---------- computed ---------- */
const mergedDisabled = computed(() => props.isDisabled || formContext?.props?.isDisabled || false)
const mergedReadonly = computed(() => props.isReadonly || formContext?.props?.isReadonly || false)
const mergedSize = computed(() => props.size || formContext?.props?.size || 'default')

/** 分组样式类 */
const groupClasses = computed(() => {
  const classes: string[] = [`see-checkbox-group--${mergedSize.value}`]
  if (props.isInline) classes.push('is-inline')
  if (mergedDisabled.value) classes.push('is-disabled')
  return classes.join(' ')
})

/** ---------- methods ---------- */
const register = (label: Label) => {
  const entry = registered.get(label)
  if (entry) entry.count++
  else registered.set(label, { label, count: 1 })
}

const unregister = (label: Label) => {
  const entry = registered.get(label)
  if (entry && --entry.count === 0) registered.delete(label)
}

const toggle = (label: Label) => {
  if (mergedDisabled.value || mergedReadonly.value) return
  const next = [...currentValues.value]
  const index = Number.isNaN(label) ? next.findIndex(Number.isNaN) : next.indexOf(label)
  if (index > -1) {
    if (props.min > 0 && next.length <= props.min) return
    next.splice(index, 1)
  } else {
    if (props.max > 0 && next.length >= props.max) return
    next.push(label)
  }
  emitValues(next)
}

/** ---------- provide ---------- */
const groupContext: CheckboxGroupContext = reactive({
  modelValue: currentValues,
  hasValue,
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
  getRegisteredLabels: () => Array.from(registered.values(), (entry) => entry.label),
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
    const next = values.filter((v) => !registered.has(v))
    const selected = props.max > 0 ? new Set(values) : undefined
    let available = selected ? props.max - next.length - checkedCount(selected) : Infinity
    for (const { label } of registered.values()) {
      if (selected && !selected.has(label)) {
        if (available <= 0) continue
        available--
      }
      next.push(label)
    }
    emitValues(next)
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
  isAllChecked: () => registered.size > 0 && checkedCount() === registered.size,
  /** 是否半选（只统计已注册的子项） */
  isIndeterminate: () => {
    const count = checkedCount()
    return count > 0 && count < registered.size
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
