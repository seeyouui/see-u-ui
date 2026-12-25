<template>
  <view
    ref="rootRef"
    class="see-radio"
    :class="radioClasses"
    :style="radioStyle"
    role="radio"
    :aria-checked="isChecked ? 'true' : 'false'"
    :aria-disabled="mergedDisabled || mergedReadonly ? 'true' : 'false'"
    :aria-readonly="mergedReadonly ? 'true' : undefined"
    :tabindex="tabIndex"
    :aria-label="label !== undefined && label !== null && label !== '' ? String(label) : undefined"
    @click="handleClick"
    @keydown="handleKeydown"
  >
    <!-- 单选框圆圈 -->
    <view class="see-radio__circle" :class="{ 'is-checked': isChecked }">
      <view v-if="isChecked" class="see-radio__inner" :style="innerStyle"></view>
    </view>
    <!-- 文字标签 -->
    <text class="see-radio__label">
      <slot>{{ label }}</slot>
    </text>
  </view>
</template>

<script lang="ts" setup>
/**
 * Radio 单选框
 * @description 在一组备选项中进行单选，必须配合 RadioGroup 使用
 * @tutorial https://www.seeuui.cn/components/radio/
 *
 * @property {String | Number | Boolean} label      选项值
 * @property {Boolean}                     isDisabled 是否禁用（默认 false）
 * @property {'small'|'default'|'large'}   size       尺寸（默认 'default'）
 * @property {Boolean}                     isBorder   是否显示边框（默认 false）
 * @property {String}                      checkedColor 选中时颜色
 * @property {String}                      name       表单字段名
 */
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { formKey, radioGroupKey } from '../../utils/shared/form-keys'
import type { RadioEmits, RadioGroupItem } from './type'

defineOptions({ name: 'SeeRadio' })

/** ---------- props ---------- */
const props = withDefaults(
  defineProps<{
    /** 选项值 */
    label?: string | number | boolean
    /** 是否禁用 */
    isDisabled?: boolean
    /** 尺寸 */
    size?: 'small' | 'default' | 'large'
    /** 是否显示边框 */
    isBorder?: boolean
    /** 选中时颜色 */
    checkedColor?: string
    /** 表单字段名 */
    name?: string
    /** v-model 绑定值（独立使用时） */
    modelValue?: string | number | boolean
  }>(),
  {
    label: '',
    isDisabled: false,
    size: 'default',
    isBorder: false,
    checkedColor: '',
    name: '',
    modelValue: ''
  }
)

/** ---------- emits ---------- */
const emit = defineEmits<RadioEmits>()

/** ---------- inject ---------- */
const radioGroup = inject(radioGroupKey, null)
const formContext = inject(formKey, null)

/** ---------- computed ---------- */
/** 本地选中状态（独立使用时） */
const localChecked = ref(false)

/** 当前是否选中 */
const isChecked = computed(() => {
  if (radioGroup) return radioGroup.modelValue === props.label
  return props.modelValue !== undefined ? props.modelValue === props.label : localChecked.value
})

/** 实际禁用状态（考虑 Group 和 Form 联动） */
const mergedDisabled = computed(() => {
  return props.isDisabled || radioGroup?.isDisabled || formContext?.props?.isDisabled || false
})

/** 实际只读状态（考虑 Group 和 Form 联动） */
const mergedReadonly = computed(() => {
  return radioGroup?.isReadonly || formContext?.props?.isReadonly || false
})

/** 是否不可交互（禁用或只读） */
const isUnavailable = computed(() => mergedDisabled.value || mergedReadonly.value)

/**
 * roving tabindex：独立使用时可聚焦；在 Group 中只有选中项（选中项不可用或未选中时为第一个可用项）可聚焦
 */
const tabIndex = computed(() => {
  if (isUnavailable.value) return -1
  if (!radioGroup || !radioGroup.items) return 0
  const items = radioGroup.items
  const checked = items.find((item) => item.label === radioGroup.modelValue && !item.isUnavailable())
  const target = checked || items.find((item) => !item.isUnavailable())
  return target === selfItem ? 0 : -1
})

/** 实际尺寸（优先 Group > 本地 > Form > default） */
const mergedSize = computed(() => {
  return radioGroup?.size || props.size || formContext?.props?.size || 'default'
})

/** 实际是否显示边框（优先 Group > 本地） */
const mergedBorder = computed(() => {
  if (radioGroup?.isBorder !== undefined) return radioGroup.isBorder
  return props.isBorder
})

/** 实际选中颜色（优先 Group > 本地） */
const mergedCheckedColor = computed(() => {
  return props.checkedColor || radioGroup?.checkedColor || ''
})

/** 样式类 */
const radioClasses = computed(() => {
  const classes: string[] = [`see-radio--${mergedSize.value}`]
  if (isChecked.value) classes.push('is-checked')
  if (mergedDisabled.value) classes.push('is-disabled')
  if (mergedReadonly.value) classes.push('is-readonly')
  if (mergedBorder.value) classes.push('is-border')
  return classes.join(' ')
})

/** 整体样式 */
const radioStyle = computed(() => {
  const style: Record<string, string> = {}
  if (isChecked.value && mergedCheckedColor.value) {
    style['--radio-checked-color'] = mergedCheckedColor.value
  }
  return style
})

/** 内圆样式 */
const innerStyle = computed(() => {
  if (mergedCheckedColor.value) {
    return { backgroundColor: mergedCheckedColor.value }
  }
  return {}
})

/** ---------- watch ---------- */
/**
 * 当外部 modelValue 变化时，同步 localChecked
 * 避免独立使用时，外部重置绑定值后 localChecked 仍为旧值
 */
watch(
  () => props.modelValue,
  (val) => {
    if (val !== undefined) {
      localChecked.value = val === props.label
    }
  }
)

/** ---------- methods ---------- */
/**
 * @title 处理点击事件
 * @description 切换选中状态，通知 Group 更新值
 */
let isUnmounted = false
const rootRef = ref<unknown>(null)

const handleClick = () => {
  if (isUnmounted || mergedDisabled.value || mergedReadonly.value) return

  if (radioGroup) {
    radioGroup.updateValue(props.label)
    // 已选中的项再次点击时 Group 不再触发更新，这里保持原有的 onChange 行为
    if (isChecked.value) emit('onChange', props.label)
  } else {
    localChecked.value = true
    emit('update:modelValue', props.label)
    emit('onChange', props.label)
  }
}

/** 选中指定的 Radio（键盘导航使用），已选中时不重复触发 */
const selectItem = (item: RadioGroupItem) => {
  if (!radioGroup || item.label === radioGroup.modelValue) return
  radioGroup.updateValue(item.label)
}

/**
 * @title 键盘操作（H5）
 * @description Enter / 空格键选中；在 Group 中方向键在可用项之间移动并选中，Home / End 跳到首 / 尾可用项
 */
const handleKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (isUnmounted) return
  const key = e.key
  if (key === 'Enter' || key === ' ' || key === 'Spacebar') {
    e.preventDefault?.()
    if (e.repeat) return
    if (isUnavailable.value) return
    if (radioGroup) selectItem(selfItem)
    else handleClick()
    return
  }
  if (!radioGroup || !radioGroup.items || isUnavailable.value) return
  const enabled = radioGroup.items.filter((item) => !item.isUnavailable())
  if (enabled.length === 0) return
  const current = enabled.indexOf(selfItem)
  let target: RadioGroupItem | undefined
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      target = enabled[(Math.max(current, 0) + 1) % enabled.length]
      break
    case 'ArrowLeft':
    case 'ArrowUp':
      target = enabled[(Math.max(current, 0) - 1 + enabled.length) % enabled.length]
      break
    case 'Home':
      target = enabled[0]
      break
    case 'End':
      target = enabled[enabled.length - 1]
      break
    default:
      return
  }
  e.preventDefault?.()
  if (!target) return
  selectItem(target)
  const next = target
  nextTick(() => {
    if (!isUnmounted) next.focus()
  })
  // #endif
}

/** ---------- lifecycle ---------- */
const selfItem: RadioGroupItem = {
  get label() {
    return props.label
  },
  isUnavailable: () => isUnavailable.value,
  focus: () => {
    // #ifdef H5
    const raw = rootRef.value as { $el?: HTMLElement } | HTMLElement | null
    const el = raw && '$el' in raw ? raw.$el : (raw as HTMLElement | null)
    if (el && typeof el.focus === 'function') el.focus()
    // #endif
  }
}

onMounted(() => {
  radioGroup?.register?.(selfItem)
})

onBeforeUnmount(() => {
  isUnmounted = true
  radioGroup?.unregister?.(selfItem)
})
</script>

<style lang="scss" scoped>
.see-radio {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
  transition: opacity 0.2s ease;

  /* ---------- 尺寸 ---------- */
  &--small {
    .see-radio__circle {
      width: 32rpx;
      height: 32rpx;
    }
    .see-radio__inner {
      width: 16rpx;
      height: 16rpx;
    }
    .see-radio__label {
      font-size: 24rpx;
      margin-left: 8rpx;
    }
  }

  &--default {
    .see-radio__circle {
      width: 40rpx;
      height: 40rpx;
    }
    .see-radio__inner {
      width: 20rpx;
      height: 20rpx;
    }
    .see-radio__label {
      font-size: 28rpx;
      margin-left: 12rpx;
    }
  }

  &--large {
    .see-radio__circle {
      width: 48rpx;
      height: 48rpx;
    }
    .see-radio__inner {
      width: 24rpx;
      height: 24rpx;
    }
    .see-radio__label {
      font-size: 32rpx;
      margin-left: 16rpx;
    }
  }

  /* ---------- 边框模式 ---------- */
  &.is-border {
    padding: 8rpx 24rpx;
    border: 2rpx solid var(--see-border-color);
    border-radius: 8rpx;
    transition:
      border-color 0.2s ease,
      background-color 0.2s ease;

    &.is-checked {
      border-color: var(--radio-checked-color, var(--see-primary));
      background-color: var(--see-primary-light);
    }

    &.is-disabled {
      border-color: var(--see-border-color);
      background-color: var(--see-bg-disabled);
    }
  }

  /* ---------- 选圆圈 ---------- */
  &__circle {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2rpx solid var(--see-border-color);
    border-radius: 50%;
    transition: border-color 0.2s ease;
    flex-shrink: 0;

    &.is-checked {
      border-color: var(--radio-checked-color, var(--see-primary));
    }
  }

  /* ---------- 内圆 ---------- */
  &__inner {
    border-radius: 50%;
    background-color: var(--radio-checked-color, var(--see-primary));
    transition: background-color 0.2s ease;
  }

  /* ---------- 文字 ---------- */
  &__label {
    color: var(--see-content-color);
    line-height: 1;
    white-space: nowrap;
  }

  /* ---------- 选中状态 ---------- */
  &.is-checked {
    .see-radio__label {
      color: var(--radio-checked-color, var(--see-primary));
    }
  }

  /* ---------- 禁用状态 ---------- */
  &.is-disabled {
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;
  }

  /* ---------- 只读状态 ---------- */
  &.is-readonly {
    cursor: default;
    pointer-events: none;
  }
}
</style>
