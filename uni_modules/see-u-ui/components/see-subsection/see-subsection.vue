<template>
  <view ref="rootRef" class="see-subsection" :class="subsectionClass" role="tablist" aria-orientation="horizontal">
    <!-- 滑块（pill 模式） -->
    <view v-if="type === 'pill'" class="see-subsection__slider" :style="sliderStyle" />

    <!-- 选项列表 -->
    <template v-for="(option, index) in normalizedOptions" :key="index">
      <view
        v-if="!isPlaceholder(option)"
        class="see-subsection__item"
        :class="{
          'see-subsection__item--active': isSelected(option),
          'see-subsection__item--disabled': isDisabled || option.isDisabled
        }"
        :style="getItemStyle(option, index)"
        role="tab"
        :aria-selected="isSelected(option) ? 'true' : 'false'"
        :aria-disabled="isDisabled || option.isDisabled ? 'true' : 'false'"
        :data-index="index"
        :tabindex="tabIndex(index)"
        @tap="handleClick(option)"
        @keydown="handleKeydown($event, index)"
      >
        <text class="see-subsection__text" :style="getTextStyle(option)">
          {{ option.label }}
        </text>
      </view>
    </template>
  </view>
</template>

<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { SubsectionOption, SeeSubsectionProps, SeeSubsectionEmits } from './type'

defineOptions({ name: 'SeeSubsection' })

/** ---------- props ---------- */
const props = withDefaults(defineProps<SeeSubsectionProps>(), {
  modelValue: '',
  options: () => [],
  type: 'default',
  size: 'default',
  activeColor: '',
  isDisabled: false,
  isFullWidth: false
})

/** ---------- emits ---------- */
const emit = defineEmits<SeeSubsectionEmits>()

let isUnmounted = false
const rootRef = ref<unknown>(null)
onBeforeUnmount(() => {
  isUnmounted = true
})

const PLACEHOLDER = { label: '', isDisabled: true } as SubsectionOption

// options 非数组（null / 字符串 / 对象等）时按空列表处理；null / 非对象的选项保留原索引但隐藏
const normalizedOptions = computed<SubsectionOption[]>(() =>
  Array.isArray(props.options) ? props.options.map((o) => (o && typeof o === 'object' ? o : PLACEHOLDER)) : []
)

const isPlaceholder = (option: SubsectionOption) => option === PLACEHOLDER

const isItemDisabled = (index: number) => {
  const option = normalizedOptions.value[index]
  return !option || isPlaceholder(option) || !!props.isDisabled || !!option.isDisabled
}

const isSelected = (option: SubsectionOption) => !isPlaceholder(option) && props.modelValue === option.value

/** ---------- computed ---------- */
const subsectionClass = computed(() => ({
  [`see-subsection--${props.type}`]: true,
  [`see-subsection--${props.size}`]: true,
  'see-subsection--full': props.isFullWidth
}))

// 可见选项在原始列表中的索引（隐藏的占位不计入滑块等分）
const visibleIndexes = computed(() => normalizedOptions.value.map((_, i) => i).filter((i) => !isPlaceholder(normalizedOptions.value[i])))

const activeIndex = computed(() => {
  return normalizedOptions.value.findIndex((o) => isSelected(o))
})

const sliderStyle = computed(() => {
  if (props.type !== 'pill') return {}
  const index = visibleIndexes.value.indexOf(activeIndex.value)
  if (activeIndex.value === -1 || index === -1) return { display: 'none' }
  // pill 模式下 .see-subsection 有 4rpx padding，滑块自身 left:4rpx + right 留 4rpx，
  // 因此滑块可活动的范围是 "100% - 8rpx"，等分 N 份；
  // 用 calc 表达式既保证宽度准确，又让 translateX 始终落在内容区内。
  const n = visibleIndexes.value.length
  const widthExpr = `calc((100% - 8rpx) / ${n})`
  const offsetExpr = `calc((100% - 8rpx) / ${n} * ${index})`
  return {
    width: widthExpr,
    transform: `translateX(${offsetExpr})`
  }
})

/** ---------- methods ---------- */
const getItemStyle = (option: SubsectionOption, _index: number) => {
  const style: Record<string, string> = {}
  if (props.isFullWidth) {
    style.flex = '1'
  }
  // button 模式下激活项背景色
  if (props.type === 'button' && props.modelValue === option.value && props.activeColor) {
    style.background = props.activeColor
  }
  return style
}

const getTextStyle = (option: SubsectionOption) => {
  const style: Record<string, string> = {}
  // default 模式下激活项文字颜色（pill 模式由 CSS 控制，避免与滑块色冲突）
  if (props.type === 'default' && props.modelValue === option.value && props.activeColor) {
    style.color = props.activeColor
  }
  // button 模式下激活项文字颜色
  if (props.type === 'button' && props.modelValue === option.value) {
    style.color = 'var(--see-dark-text, #ffffff)'
  }
  return style
}

const handleClick = (option: SubsectionOption) => {
  if (isUnmounted || !option || isPlaceholder(option)) return
  if (props.isDisabled || option.isDisabled) return
  if (option.value !== props.modelValue) {
    emit('update:modelValue', option.value)
    emit('onChange', option.value, option)
  }
}

/** ---------- 键盘操作（H5） ---------- */
/** roving tabindex：选中项可用时为选中项，否则为第一个可用项 */
const focusableIndex = computed(() => {
  if (props.isDisabled) return -1
  const active = activeIndex.value
  if (active !== -1 && !isItemDisabled(active)) return active
  return normalizedOptions.value.findIndex((_, i) => !isItemDisabled(i))
})

const tabIndex = (index: number) => {
  if (isItemDisabled(index)) return -1
  return index === focusableIndex.value ? 0 : -1
}

const focusItem = (index: number) => {
  nextTick(() => {
    if (isUnmounted) return
    const raw = rootRef.value as { $el?: HTMLElement } | HTMLElement | null
    const root = raw && '$el' in raw ? raw.$el : (raw as HTMLElement | null)
    const items = root && root.querySelectorAll ? root.querySelectorAll('.see-subsection__item') : null
    const el = items ? (Array.from(items).find((n) => n.getAttribute('data-index') === String(index)) as HTMLElement | undefined) : undefined
    if (el && typeof el.focus === 'function') el.focus()
  })
}

const handleKeydown = (e: KeyboardEvent, index: number) => {
  // #ifdef H5
  if (isUnmounted || isItemDisabled(index)) return
  const list = normalizedOptions.value
  const key = e.key
  if (key === 'Enter' || key === ' ' || key === 'Spacebar') {
    e.preventDefault?.()
    if (e.repeat) return
    handleClick(list[index])
    return
  }
  const enabled = visibleIndexes.value.filter((i) => !isItemDisabled(i))
  if (enabled.length === 0) return
  const current = enabled.indexOf(index)
  let target: number | undefined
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
  if (target === undefined) return
  handleClick(list[target])
  focusItem(target)
  // #endif
}
</script>
<style lang="scss" scoped>
.see-subsection {
  position: relative;
  display: flex;
  align-items: center;
  background: var(--see-subsection-bg, var(--see-border-four-color));
  border-radius: 8rpx;
  overflow: hidden;

  &--full {
    width: 100%;
  }

  &--small {
    height: 48rpx;

    .see-subsection__text {
      font-size: 24rpx;
    }
  }

  &--default {
    height: var(--see-subsection-height, 56rpx);

    .see-subsection__text {
      font-size: 28rpx;
    }
  }

  &--large {
    height: 72rpx;

    .see-subsection__text {
      font-size: 30rpx;
    }
  }

  // default 模式
  &--default &__item {
    position: relative;
    z-index: 1;
  }

  &--default &__item--active {
    .see-subsection__text {
      color: var(--see-subsection-active-color, var(--see-dark-text, #ffffff));
    }
  }

  &--default &__item--active::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 16rpx;
    right: 16rpx;
    height: 4rpx;
    background: var(--see-subsection-active-bg, var(--see-primary));
    border-radius: 2rpx;
  }

  // button 模式
  &--button {
    background: var(--see-subsection-bg, var(--see-border-four-color));
    padding: 4rpx;
  }

  &--button &__item {
    border-radius: 6rpx;
  }

  &--button &__item--active {
    background: var(--see-subsection-active-bg, var(--see-primary));

    .see-subsection__text {
      color: var(--see-subsection-active-color, var(--see-dark-text, #ffffff));
    }
  }

  // pill 模式
  &--pill {
    background: var(--see-subsection-bg, var(--see-border-four-color));
    padding: 4rpx;
  }

  &--pill &__item {
    border-radius: 8rpx;
  }

  &--pill &__item--active {
    .see-subsection__text {
      color: var(--see-subsection-active-color, var(--see-dark-text, #ffffff));
    }
  }

  &__slider {
    position: absolute;
    top: 4rpx;
    bottom: 4rpx;
    left: 4rpx;
    background: var(--see-subsection-active-bg, var(--see-primary));
    border-radius: 6rpx;
    transition: transform 0.3s ease;
    z-index: 0;
  }

  &__item {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 16rpx;
    box-sizing: border-box;
    position: relative;
    z-index: 1;

    &--disabled {
      opacity: 0.5;
      pointer-events: none;
    }
  }

  &__text {
    font-size: 28rpx;
    color: var(--see-subsection-inactive-color, var(--see-main-color));
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
</style>
