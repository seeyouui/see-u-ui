<template>
  <view class="see-time-select">
    <view
      class="see-time-select__trigger"
      :class="{
        'see-time-select__trigger--disabled': isDisabled,
        'see-time-select__trigger--readonly': isReadonly && !isDisabled,
        'see-time-select__trigger--active': show
      }"
      role="combobox"
      :aria-label="resolvedAria"
      :aria-expanded="show ? 'true' : 'false'"
      :aria-disabled="isDisabled ? 'true' : 'false'"
      :aria-readonly="isReadonly ? 'true' : 'false'"
      aria-haspopup="listbox"
      :tabindex="isLocked ? -1 : 0"
      @tap="handleOpen"
      @keydown="handleTriggerKeydown"
    >
      <text class="see-time-select__value" :class="{ 'see-time-select__value--placeholder': !modelValue }">
        {{ modelValue || resolvedPlaceholder }}
      </text>
      <text
        v-if="isClearable && modelValue && !isLocked"
        class="see-time-select__clear"
        role="button"
        aria-label="clear"
        tabindex="0"
        @tap.stop="handleClear"
        @keydown="handleClearKeydown"
      >
        ×
      </text>
      <text v-else class="see-time-select__arrow" aria-hidden="true">▾</text>
    </view>

    <see-popup
      :show="show"
      position="bottom"
      :is-round="true"
      :is-safe-area="true"
      @update:show="onPopupShow"
      @on-open="emit('onOpen')"
      @on-close="emit('onClose')"
    >
      <view ref="panelRef" class="see-time-select__panel" role="dialog" :aria-label="resolvedTitle" @keydown="handlePanelKeydown">
        <view class="see-time-select__header">
          <text class="see-time-select__title">{{ resolvedTitle }}</text>
          <text class="see-time-select__cancel" role="button" tabindex="0" @tap="close" @keydown="handleCancelKeydown">{{ cancelText }}</text>
        </view>
        <scroll-view scroll-y class="see-time-select__list" role="listbox" :aria-label="resolvedTitle" :style="{ maxHeight: maxHeight }">
          <view
            v-for="(opt, index) in options"
            :key="opt.value"
            class="see-time-select__option"
            :class="{
              'see-time-select__option--active': opt.value === modelValue,
              'see-time-select__option--disabled': opt.isDisabled
            }"
            role="option"
            :aria-selected="opt.value === modelValue ? 'true' : 'false'"
            :aria-disabled="opt.isDisabled ? 'true' : 'false'"
            :data-index="index"
            :tabindex="optionTabIndex(index)"
            @tap="handleSelect(opt)"
            @keydown="handleOptionKeydown($event, index)"
          >
            <text class="see-time-select__option-text">{{ opt.value }}</text>
            <text v-if="opt.value === modelValue" class="see-time-select__check" aria-hidden="true">✓</text>
          </view>
          <view v-if="!options.length" class="see-time-select__empty">
            <text>{{ emptyText }}</text>
          </view>
        </scroll-view>
      </view>
    </see-popup>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeTimeSelect 时间段选择
 * @description 按步长生成 HH:mm 选项，底部弹层点选；适合预约/排班
 * @tutorial https://www.seeuui.cn/components/time-select/
 */
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { formKey } from '../../utils/shared/form-keys'
import type { FormContext } from '../../utils/shared/form-types'
import SeePopup from '../see-popup/see-popup.vue'
import type { SeeTimeSelectEmits, SeeTimeSelectExpose, SeeTimeSelectProps } from './type'

defineOptions({ name: 'SeeTimeSelect' })

const props = withDefaults(defineProps<SeeTimeSelectProps>(), {
  modelValue: '',
  start: '09:00',
  end: '18:00',
  step: 30,
  minTime: '',
  maxTime: '',
  placeholder: '',
  title: '',
  isDisabled: false,
  isReadonly: false,
  isClearable: false,
  maxHeight: '50vh',
  ariaLabel: ''
})

const emit = defineEmits<SeeTimeSelectEmits>()

const show = ref(false)
const panelRef = ref<unknown>(null)
let isUnmounted = false
onBeforeUnmount(() => {
  isUnmounted = true
})

// 父级 Form 的禁用 / 只读状态向下传递
const formContext = inject<FormContext | null>(formKey, null)
const isDisabled = computed(() => !!props.isDisabled || !!formContext?.props?.isDisabled)
const isReadonly = computed(() => !!props.isReadonly || !!formContext?.props?.isReadonly)
const isLocked = computed(() => isDisabled.value || isReadonly.value)

const parseHm = (value: string): number | null => {
  const m = /^(\d{1,2}):(\d{2})$/.exec((value || '').trim())
  if (!m) return null
  const h = Number(m[1])
  const min = Number(m[2])
  if (h < 0 || h > 23 || min < 0 || min > 59) return null
  return h * 60 + min
}

const formatHm = (total: number): string => {
  const h = Math.floor(total / 60)
  const min = total % 60
  return String(h).padStart(2, '0') + ':' + String(min).padStart(2, '0')
}

// start / end 非法时回退为默认值；start 晚于 end 时交换两者
const resolveBound = (value: unknown, fallback: string): number => {
  const parsed = typeof value === 'string' ? parseHm(value) : null
  return parsed ?? (parseHm(fallback) as number)
}

// step 非有限数或小于 1 时回退为默认 30；小数向下取整，避免 0 或负数步长导致死循环
const safeStep = computed(() => {
  const n = Number(props.step)
  if (!Number.isFinite(n) || n < 1) return 30
  return Math.floor(n)
})

const options = computed(() => {
  let start = resolveBound(props.start, '09:00')
  let end = resolveBound(props.end, '18:00')
  if (start > end) [start, end] = [end, start]
  const step = safeStep.value

  const minBound = props.minTime ? parseHm(props.minTime) : null
  const maxBound = props.maxTime ? parseHm(props.maxTime) : null
  const list: Array<{ value: string; isDisabled: boolean }> = []
  for (let t = start; t <= end; t += step) {
    const value = formatHm(t)
    let isDisabled = false
    if (minBound != null && t < minBound) isDisabled = true
    if (maxBound != null && t > maxBound) isDisabled = true
    list.push({ value, isDisabled })
  }
  return list
})

const resolvedPlaceholder = computed(() => props.placeholder || '请选择时间')
const resolvedTitle = computed(() => props.title || '选择时间')
const resolvedAria = computed(() => props.ariaLabel || resolvedTitle.value)
const cancelText = '取消'
const emptyText = '暂无可选时间'

const open = () => {
  if (isLocked.value) return
  show.value = true
}

const close = () => {
  show.value = false
}

const onPopupShow = (value: boolean) => {
  show.value = value
}

const handleOpen = () => open()

const handleSelect = (opt: { value: string; isDisabled: boolean }) => {
  if (opt.isDisabled) return
  emit('update:modelValue', opt.value)
  emit('onChange', opt.value)
  close()
}

const handleClear = () => {
  if (isLocked.value) return
  emit('update:modelValue', '')
  emit('onChange', '')
  emit('onClear')
}

watch(isLocked, (locked) => {
  if (locked && show.value) close()
})

// ==================== 键盘操作（H5） ====================

const isActivationKey = (e: KeyboardEvent) => e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar'

/** roving tabindex：选中且可用的选项，否则第一个可用选项 */
const focusableIndex = computed(() => {
  const list = options.value
  const selected = list.findIndex((opt) => !opt.isDisabled && opt.value === props.modelValue)
  if (selected !== -1) return selected
  return list.findIndex((opt) => !opt.isDisabled)
})

const optionTabIndex = (index: number) => {
  if (options.value[index]?.isDisabled) return -1
  return index === focusableIndex.value ? 0 : -1
}

const getPanel = (): HTMLElement | null => {
  const raw = panelRef.value as { $el?: HTMLElement } | HTMLElement | null
  const el = raw && '$el' in raw ? raw.$el : (raw as HTMLElement | null)
  return el && typeof el.querySelectorAll === 'function' ? el : null
}

const focusOption = (index: number) => {
  nextTick(() => {
    if (isUnmounted) return
    const panel = getPanel()
    const items = panel ? Array.from(panel.querySelectorAll('.see-time-select__option')) : []
    const el = items.find((n) => n.getAttribute('data-index') === String(index)) as HTMLElement | undefined
    if (el && typeof el.focus === 'function') el.focus()
  })
}

const handleTriggerKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (isLocked.value) return
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault?.()
    if (!show.value) open()
    if (focusableIndex.value !== -1) focusOption(focusableIndex.value)
    return
  }
  if (!isActivationKey(e)) return
  e.preventDefault?.()
  if (e.repeat) return
  if (show.value) close()
  else open()
  // #endif
}

const handleClearKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (!isActivationKey(e)) return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  handleClear()
  // #endif
}

const handleCancelKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (!isActivationKey(e)) return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  close()
  // #endif
}

const handlePanelKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (e.key !== 'Escape' || !show.value) return
  e.stopPropagation?.()
  close()
  // #endif
}

const handleOptionKeydown = (e: KeyboardEvent, index: number) => {
  // #ifdef H5
  const list = options.value
  if (list[index]?.isDisabled) return
  if (isActivationKey(e)) {
    e.preventDefault?.()
    if (e.repeat) return
    handleSelect(list[index])
    return
  }
  const enabled = list.map((_, i) => i).filter((i) => !list[i].isDisabled)
  if (!enabled.length) return
  const current = enabled.indexOf(index)
  let target: number | undefined
  switch (e.key) {
    case 'ArrowDown':
    case 'ArrowRight':
      target = enabled[(current + 1) % enabled.length]
      break
    case 'ArrowUp':
    case 'ArrowLeft':
      target = enabled[(current - 1 + enabled.length) % enabled.length]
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
  focusOption(target)
  // #endif
}

defineExpose<SeeTimeSelectExpose>({ open, close })
</script>

<style lang="scss" scoped>
.see-time-select {
  width: 100%;

  &__trigger {
    display: flex;
    align-items: center;
    box-sizing: border-box;
    min-height: 72rpx;
    padding: 0 24rpx;
    background: var(--see-bg-color);
    border: 1px solid var(--see-border-color);
    border-radius: 12rpx;
    gap: 12rpx;

    &--disabled {
      opacity: 0.5;
      pointer-events: none;
    }

    &--readonly {
      cursor: default;
    }

    &--active {
      border-color: var(--see-primary);
    }
  }

  &__value {
    flex: 1;
    font-size: 28rpx;
    color: var(--see-main-color);
    line-height: 1.4;

    &--placeholder {
      color: var(--see-tips-color);
    }
  }

  &__arrow,
  &__clear {
    font-size: 28rpx;
    color: var(--see-tips-color);
    line-height: 1;
    padding: 8rpx;
  }

  &__clear {
    color: var(--see-light-color, #c0c4cc);
  }

  &__panel {
    background: var(--see-bg-color);
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 28rpx 32rpx 16rpx;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 600;
    color: var(--see-main-color);
  }

  &__cancel {
    font-size: 28rpx;
    color: var(--see-tips-color);
  }

  &__list {
    width: 100%;
  }

  &__option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 28rpx 32rpx;
    border-top: 1px solid var(--see-border-four-color);

    &--active {
      .see-time-select__option-text {
        color: var(--see-primary);
        font-weight: 600;
      }
    }

    &--disabled {
      opacity: 0.4;
      pointer-events: none;
    }
  }

  &__option-text {
    font-size: 28rpx;
    color: var(--see-main-color);
  }

  &__check {
    font-size: 28rpx;
    color: var(--see-primary);
  }

  &__empty {
    padding: 48rpx;
    text-align: center;
    color: var(--see-tips-color);
    font-size: 26rpx;
  }
}
</style>
