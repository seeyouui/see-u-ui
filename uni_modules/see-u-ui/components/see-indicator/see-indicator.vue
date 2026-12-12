<template>
  <view class="see-indicator" :class="rootClass" :style="rootStyle" role="tablist" :aria-label="resolvedAria">
    <view
      v-for="index in indexes"
      :key="index"
      class="see-indicator__item"
      :class="{
        'see-indicator__item--active': index === modelValue,
        'see-indicator__item--clickable': isClickable
      }"
      :style="itemStyle(index)"
      role="tab"
      :aria-selected="index === modelValue ? 'true' : 'false'"
      :aria-label="String(index + 1)"
      @tap="handleClick(index)"
    >
      <text v-if="type === 'number'" class="see-indicator__number">{{ index + 1 }}</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeIndicator 指示器
 * @description 独立 dots/line/number 指示器，可点击切换，适合自定义轮播与分页内容
 * @tutorial https://www.seeuui.cn/components/indicator/
 */
import { computed } from 'vue'
import type { SeeIndicatorEmits, SeeIndicatorProps } from './type'

defineOptions({ name: 'SeeIndicator' })

const props = withDefaults(defineProps<SeeIndicatorProps>(), {
  count: 0,
  modelValue: 0,
  type: 'dots',
  direction: 'horizontal',
  isClickable: false,
  activeColor: 'var(--see-primary)',
  inactiveColor: 'var(--see-border-color)',
  size: '16rpx',
  gap: '12rpx',
  ariaLabel: ''
})

const emit = defineEmits<SeeIndicatorEmits>()

const indexes = computed(() => {
  const n = Math.max(0, Math.floor(Number(props.count) || 0))
  return Array.from({ length: n }, (_, i) => i)
})

const rootClass = computed(() => ({
  [`see-indicator--${props.type}`]: true,
  [`see-indicator--${props.direction}`]: true,
  'see-indicator--clickable': props.isClickable
}))

const rootStyle = computed(() => ({
  gap: props.gap,
  '--see-indicator-active': props.activeColor,
  '--see-indicator-inactive': props.inactiveColor,
  '--see-indicator-size': props.size
}))

const resolvedAria = computed(() => props.ariaLabel || '指示器')

const itemStyle = (index: number) => {
  const active = index === props.modelValue
  const style: Record<string, string> = {
    background: active ? props.activeColor : props.inactiveColor
  }
  if (props.type === 'dots') {
    style.width = props.size
    style.height = props.size
  } else if (props.type === 'line') {
    if (props.direction === 'vertical') {
      style.width = props.size
      style.height = active ? `calc(${props.size} * 2.5)` : props.size
    } else {
      style.height = props.size
      style.width = active ? `calc(${props.size} * 2.5)` : props.size
    }
  } else {
    style.background = 'transparent'
    style.color = active ? props.activeColor : props.inactiveColor
  }
  return style
}

const handleClick = (index: number) => {
  emit('onClick', index)
  if (!props.isClickable) return
  if (index === props.modelValue) return
  emit('update:modelValue', index)
  emit('onChange', index)
}
</script>

<style lang="scss" scoped>
.see-indicator {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  &--vertical {
    flex-direction: column;
  }

  &__item {
    box-sizing: border-box;
    border-radius: 999rpx;
    transition:
      width 0.2s ease,
      height 0.2s ease,
      background 0.2s ease,
      color 0.2s ease;

    &--clickable {
      cursor: pointer;
    }
  }

  &--dots &__item {
    width: var(--see-indicator-size, 16rpx);
    height: var(--see-indicator-size, 16rpx);
  }

  &--line &__item {
    border-radius: 999rpx;
  }

  &--number &__item {
    min-width: 32rpx;
    padding: 0 4rpx;
    background: transparent !important;
  }

  &__number {
    font-size: 24rpx;
    line-height: 1.2;
    color: inherit;
  }
}
</style>
