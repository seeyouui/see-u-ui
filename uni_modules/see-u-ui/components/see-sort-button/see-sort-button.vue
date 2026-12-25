<template>
  <view
    class="see-sort-button"
    :class="rootClass"
    :style="rootStyle"
    role="button"
    :aria-label="resolvedAriaLabel"
    :aria-disabled="isDisabled ? 'true' : 'false'"
    :aria-sort="ariaSort"
    :tabindex="isDisabled ? -1 : 0"
    @tap="handleClick"
    @keydown="handleKeydown"
  >
    <view class="see-sort-button__label">
      <slot>
        <text class="see-sort-button__text">{{ title }}</text>
      </slot>
    </view>
    <view class="see-sort-button__arrows" aria-hidden="true">
      <view class="see-sort-button__arrow see-sort-button__arrow--up" :class="{ 'is-active': currentOrder === 'asc' }" />
      <view class="see-sort-button__arrow see-sort-button__arrow--down" :class="{ 'is-active': currentOrder === 'desc' }" />
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeSortButton 排序按钮
 * @description 列表/工具栏排序：升序、降序、未排序循环切换
 * @tutorial https://www.seeuui.cn/components/sort-button/
 */
import { computed } from 'vue'
import type { SeeSortButtonProps, SeeSortButtonEmits, SortButtonOrder } from './type'

defineOptions({ name: 'SeeSortButton' })

const props = withDefaults(defineProps<SeeSortButtonProps>(), {
  modelValue: '',
  title: '',
  isAllowReset: true,
  isDisabled: false,
  activeColor: 'var(--see-primary, #3c9cff)',
  color: 'var(--see-main-color)',
  ariaLabel: ''
})

const emit = defineEmits<SeeSortButtonEmits>()

// modelValue 不是 '' / 'asc' / 'desc'（如大小写不符、数字、null）时按未排序处理
const currentOrder = computed<SortButtonOrder>(() => {
  const v = props.modelValue
  return v === 'asc' || v === 'desc' ? v : ''
})

const rootClass = computed(() => ({
  'is-disabled': props.isDisabled,
  'is-active': currentOrder.value !== '',
  'is-asc': currentOrder.value === 'asc',
  'is-desc': currentOrder.value === 'desc'
}))

const rootStyle = computed(() => ({
  color: currentOrder.value ? props.activeColor : props.color,
  '--see-sort-button-active': props.activeColor,
  '--see-sort-button-color': props.color
}))

const resolvedAriaLabel = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  const base = props.title || '排序'
  if (currentOrder.value === 'asc') return base + '，升序'
  if (currentOrder.value === 'desc') return base + '，降序'
  return base + '，未排序'
})

const ariaSort = computed(() => {
  if (currentOrder.value === 'asc') return 'ascending'
  if (currentOrder.value === 'desc') return 'descending'
  return 'none'
})

const nextOrder = (current: SortButtonOrder): SortButtonOrder => {
  if (current === '') return 'asc'
  if (current === 'asc') return 'desc'
  return props.isAllowReset ? '' : 'asc'
}

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
  const next = nextOrder(currentOrder.value)
  emit('update:modelValue', next)
  emit('onChange', next)
}

const handleKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (props.isDisabled) return
  if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return
  e.preventDefault?.()
  if (e.repeat) return
  handleClick()
  // #endif
}
</script>

<style lang="scss" scoped>
.see-sort-button {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 8rpx 4rpx;
  color: var(--see-sort-button-color, var(--see-main-color));
  font-size: 28rpx;
  line-height: 1.2;
  user-select: none;

  &.is-disabled {
    opacity: 0.5;
    pointer-events: none;
  }

  &.is-active {
    color: var(--see-sort-button-active, var(--see-primary, #3c9cff));
  }

  &__label {
    display: inline-flex;
    align-items: center;
  }

  &__text {
    line-height: 1.2;
  }

  &__arrows {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4rpx;
  }

  &__arrow {
    width: 0;
    height: 0;
    border-left: 8rpx solid transparent;
    border-right: 8rpx solid transparent;
    opacity: 0.35;

    &--up {
      border-bottom: 10rpx solid currentColor;
    }

    &--down {
      border-top: 10rpx solid currentColor;
    }

    &.is-active {
      opacity: 1;
      color: var(--see-sort-button-active, var(--see-primary, #3c9cff));
    }
  }
}
</style>
