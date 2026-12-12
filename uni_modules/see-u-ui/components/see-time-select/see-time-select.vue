<template>
  <view class="see-time-select">
    <view
      class="see-time-select__trigger"
      :class="{
        'see-time-select__trigger--disabled': isDisabled,
        'see-time-select__trigger--active': show
      }"
      role="combobox"
      :aria-label="resolvedAria"
      :aria-expanded="show ? 'true' : 'false'"
      :aria-disabled="isDisabled ? 'true' : 'false'"
      @tap="handleOpen"
    >
      <text class="see-time-select__value" :class="{ 'see-time-select__value--placeholder': !modelValue }">
        {{ modelValue || resolvedPlaceholder }}
      </text>
      <text v-if="isClearable && modelValue && !isDisabled" class="see-time-select__clear" role="button" aria-label="clear" @tap.stop="handleClear">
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
      <view class="see-time-select__panel" role="listbox" :aria-label="resolvedTitle">
        <view class="see-time-select__header">
          <text class="see-time-select__title">{{ resolvedTitle }}</text>
          <text class="see-time-select__cancel" role="button" @tap="close">{{ cancelText }}</text>
        </view>
        <scroll-view scroll-y class="see-time-select__list" :style="{ maxHeight: maxHeight }">
          <view
            v-for="opt in options"
            :key="opt.value"
            class="see-time-select__option"
            :class="{
              'see-time-select__option--active': opt.value === modelValue,
              'see-time-select__option--disabled': opt.isDisabled
            }"
            role="option"
            :aria-selected="opt.value === modelValue ? 'true' : 'false'"
            :aria-disabled="opt.isDisabled ? 'true' : 'false'"
            @tap="handleSelect(opt)"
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
import { computed, ref } from 'vue'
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
  isClearable: false,
  maxHeight: '50vh',
  ariaLabel: ''
})

const emit = defineEmits<SeeTimeSelectEmits>()

const show = ref(false)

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

const options = computed(() => {
  const start = parseHm(props.start)
  const end = parseHm(props.end)
  const step = Math.max(1, Math.floor(Number(props.step) || 30))
  if (start == null || end == null || start > end) return [] as Array<{ value: string; isDisabled: boolean }>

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
  if (props.isDisabled) return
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
  if (props.isDisabled) return
  emit('update:modelValue', '')
  emit('onChange', '')
  emit('onClear')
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
