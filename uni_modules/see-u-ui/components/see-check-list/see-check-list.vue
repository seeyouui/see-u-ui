<template>
  <view
    ref="rootRef"
    class="see-check-list"
    :class="{ 'see-check-list--disabled': isDisabled, 'see-check-list--readonly': isReadonly }"
    role="listbox"
    :aria-label="listAria"
    :aria-multiselectable="props.multiple ? 'true' : 'false'"
    :aria-disabled="isDisabled ? 'true' : undefined"
    :aria-readonly="isReadonly ? 'true' : undefined"
  >
    <see-cell-group :title="props.title" :is-inset="props.isInset">
      <see-cell
        v-for="(opt, index) in safeOptions"
        :key="String(opt.value)"
        :title="opt.title"
        :label="opt.label"
        :border="true"
        click-effect="background"
        :class="{
          'see-check-list__item--disabled': isOptionDisabled(opt),
          'see-check-list__item--checked': isChecked(opt.value)
        }"
        role="option"
        :aria-selected="isChecked(opt.value) ? 'true' : 'false'"
        :aria-disabled="isOptionDisabled(opt) ? 'true' : undefined"
        :data-index="index"
        :tabindex="tabIndex(index)"
        @on-click="() => handleSelect(opt)"
        @keydown="handleKeydown($event, index)"
      >
        <template #right>
          <text v-if="isChecked(opt.value)" class="see-check-list__check" :style="{ color: props.checkedColor }" aria-hidden="true">✓</text>
        </template>
      </see-cell>
    </see-cell-group>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeCheckList 可勾选列表
 * @description 单元格风格单选/多选列表，支持 max、禁用项与 inset 分组。
 * @tutorial https://www.seeuui.cn/components/check-list/
 * @property {Array|String|Number} modelValue 选中值
 * @property {Array} options 选项
 * @property {Boolean} multiple 是否多选
 * @property {Number} max 多选最大数量
 * @property {Boolean} isInset 圆角卡片
 * @property {String} title 分组标题
 * @property {String} checkedColor 选中色
 * @property {Boolean} isDisabled 是否禁用
 * @property {Boolean} isReadonly 是否只读
 * @property {String} ariaLabel 无障碍标签
 * @event {Function} onChange 选中变化
 * @event {Function} onDisabledClick 点击禁用项
 */
import { computed, inject, nextTick, onBeforeUnmount, ref } from 'vue'
import { formKey } from '../../utils/shared/form-keys'
import type { FormContext } from '../../utils/shared/form-types'
import SeeCell from '../see-cell/see-cell.vue'
import SeeCellGroup from '../see-cell-group/see-cell-group.vue'
import type { CheckListOption, SeeCheckListEmits, SeeCheckListProps } from './type'

defineOptions({ name: 'SeeCheckList' })

const props = withDefaults(defineProps<SeeCheckListProps>(), {
  options: () => [],
  multiple: true,
  max: 0,
  isInset: false,
  title: '',
  checkedColor: 'var(--see-primary)',
  isDisabled: false,
  isReadonly: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeCheckListEmits>()

const rootRef = ref<unknown>(null)
let isUnmounted = false
onBeforeUnmount(() => {
  isUnmounted = true
})

// 父级 Form 的禁用 / 只读状态向下传递
const formContext = inject<FormContext | null>(formKey, null)
const isDisabled = computed(() => !!props.isDisabled || !!formContext?.props?.isDisabled)
const isReadonly = computed(() => !!props.isReadonly || !!formContext?.props?.isReadonly)
const isLocked = computed(() => isDisabled.value || isReadonly.value)

const listAria = computed(() => props.ariaLabel || props.title || undefined)

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object'

// options 非数组时按空列表处理；null / 非对象的选项会被忽略
const safeOptions = computed<CheckListOption[]>(() => {
  const raw: unknown = props.options
  if (!Array.isArray(raw)) return []
  return raw.filter((o): o is CheckListOption => isRecord(o))
})

const isScalar = (v: unknown): v is string | number => typeof v === 'string' || typeof v === 'number'

const selectedSet = computed(() => {
  const v: unknown = props.modelValue
  if (v === undefined || v === null || v === '') return new Set<string | number>()
  if (Array.isArray(v)) {
    const list = v.filter(isScalar)
    // 单选时值误传数组只取第一个值
    return new Set(props.multiple ? list : list.slice(0, 1))
  }
  // 多选时值误传标量视为选中一项
  return isScalar(v) ? new Set([v]) : new Set<string | number>()
})

// max 非有限数或不大于 0 时不限制；小数向下取整
const maxCount = computed(() => {
  const n = Number(props.max)
  if (!Number.isFinite(n) || n <= 0) return 0
  return Math.floor(n)
})

const isChecked = (value: string | number) => selectedSet.value.has(value)

const isOptionDisabled = (opt: CheckListOption) => !!opt.isDisabled || isDisabled.value

const handleSelect = (opt: CheckListOption) => {
  if (opt.isDisabled) {
    if (!isLocked.value) emit('onDisabledClick', opt)
    return
  }
  if (isLocked.value) return

  if (!props.multiple) {
    const next = opt.value
    emit('update:modelValue', next)
    emit('onChange', next, opt)
    return
  }

  const next = new Set(selectedSet.value)
  if (next.has(opt.value)) {
    next.delete(opt.value)
  } else {
    if (maxCount.value > 0 && next.size >= maxCount.value) {
      return
    }
    next.add(opt.value)
  }
  const arr = Array.from(next)
  emit('update:modelValue', arr)
  emit('onChange', arr, opt)
}

// ==================== 键盘操作（H5） ====================

/** roving tabindex：第一个选中且可用的选项，否则第一个可用选项 */
const focusableIndex = computed(() => {
  const list = safeOptions.value
  const selected = list.findIndex((opt) => !opt.isDisabled && isChecked(opt.value))
  if (selected !== -1) return selected
  return list.findIndex((opt) => !opt.isDisabled)
})

const tabIndex = (index: number) => {
  if (isLocked.value || safeOptions.value[index]?.isDisabled) return -1
  return index === focusableIndex.value ? 0 : -1
}

const focusItem = (index: number) => {
  nextTick(() => {
    if (isUnmounted) return
    const raw = rootRef.value as { $el?: HTMLElement } | HTMLElement | null
    const root = raw && '$el' in raw ? raw.$el : (raw as HTMLElement | null)
    const items = root && root.querySelectorAll ? Array.from(root.querySelectorAll('.see-cell')) : []
    const el = items.find((n) => n.getAttribute('data-index') === String(index)) as HTMLElement | undefined
    if (el && typeof el.focus === 'function') el.focus()
  })
}

const handleKeydown = (e: KeyboardEvent, index: number) => {
  // #ifdef H5
  if (isUnmounted) return
  const list = safeOptions.value
  const opt = list[index]
  if (!opt) return
  const key = e.key
  if (key === 'Enter' || key === ' ' || key === 'Spacebar') {
    e.preventDefault?.()
    if (e.repeat || isLocked.value) return
    handleSelect(opt)
    return
  }
  if (isLocked.value) return
  const enabled = list.map((_, i) => i).filter((i) => !list[i].isDisabled)
  if (enabled.length === 0) return
  const current = enabled.indexOf(index)
  let target: number | undefined
  switch (key) {
    case 'ArrowDown':
    case 'ArrowRight':
      target = enabled[(Math.max(current, 0) + 1) % enabled.length]
      break
    case 'ArrowUp':
    case 'ArrowLeft':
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
  if (target === undefined || target === index) return
  // 方向键只移动焦点，不改变选中项
  focusItem(target)
  // #endif
}
</script>

<style lang="scss" scoped>
.see-check-list__check {
  font-size: 32rpx;
  font-weight: 600;
  line-height: 1;
}

.see-check-list__item--disabled {
  opacity: 0.45;
}

.see-check-list--disabled {
  opacity: 0.6;
}
</style>
