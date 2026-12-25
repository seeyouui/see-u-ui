<template>
  <view ref="rootRef" class="see-sidebar" :style="rootStyle" role="tablist" aria-orientation="vertical" aria-label="侧边导航">
    <template v-for="(item, index) in normalizedItems" :key="resolveKey(item, index)">
      <view
        v-if="!isPlaceholder(item)"
        class="see-sidebar__item"
        :class="{
          'see-sidebar__item--active': activeIndex === index,
          'see-sidebar__item--disabled': item.isDisabled
        }"
        role="tab"
        :aria-selected="activeIndex === index ? 'true' : 'false'"
        :aria-disabled="item.isDisabled ? 'true' : 'false'"
        :aria-label="item.title"
        :data-index="index"
        :tabindex="tabIndex(index)"
        @tap="handleClick(item, index)"
        @keydown="handleKeydown($event, index)"
      >
        <view v-if="showIndicator && activeIndex === index" class="see-sidebar__indicator" :style="indicatorStyle" />
        <text class="see-sidebar__title" :style="titleStyle(item, index)">{{ item.title }}</text>
        <view v-if="item.dot" class="see-sidebar__dot" />
        <view v-else-if="item.badge !== undefined && item.badge !== null && item.badge !== ''" class="see-sidebar__badge">
          <text class="see-sidebar__badge-text">{{ item.badge }}</text>
        </view>
      </view>
    </template>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeSidebar 侧边导航
 * @description 垂直侧边导航，用于分类切换；支持徽标/红点、禁用、选中指示条
 * @tutorial https://www.seeuui.cn/components/sidebar/
 * @property {String|Number} modelValue 当前选中项
 * @property {Array} items 选项列表
 * @property {String} width 宽度
 * @property {String} activeColor 选中色
 * @property {String} inactiveColor 未选中色
 * @property {String} bgColor 背景色
 * @property {Boolean} showIndicator 是否显示选中指示条
 * @event {Function} onChange 选中变化
 * @event {Function} onClick 点击选项
 */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { SeeSidebarProps, SeeSidebarEmits, SidebarItem } from './type'

defineOptions({ name: 'SeeSidebar' })

const props = withDefaults(defineProps<SeeSidebarProps>(), {
  modelValue: 0,
  items: () => [],
  width: '180rpx',
  activeColor: '',
  inactiveColor: '',
  bgColor: '',
  showIndicator: true
})

const emit = defineEmits<SeeSidebarEmits>()

const PLACEHOLDER: SidebarItem = { title: '', isDisabled: true }

// items 非数组（null / 字符串等）时按空列表处理；过滤掉 null / 非对象的选项，避免渲染时报错
const normalizedItems = computed<SidebarItem[]>(() =>
  Array.isArray(props.items) ? props.items.map((item) => (item && typeof item === 'object' ? item : PLACEHOLDER)) : []
)

// null / 非对象选项保留原索引但隐藏，避免后续选项的索引发生偏移
const isPlaceholder = (item: SidebarItem) => item === PLACEHOLDER

const hasName = (item: SidebarItem) => item.name !== undefined && item.name !== null

const resolveKey = (item: SidebarItem, index: number) => (hasName(item) ? (item.name as string | number) : index)

// 选中项索引：优先匹配选项的 name，没有任何 name 匹配时才把 modelValue 当作索引，
// 避免某个选项的 name 与另一个选项的索引相同时出现两个选中项
const activeIndex = computed(() => {
  const list = normalizedItems.value
  const byName = list.findIndex((item) => hasName(item) && item.name === props.modelValue)
  if (byName !== -1) return byName
  const value = props.modelValue
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < list.length) return value
  return -1
})

let isUnmounted = false
const rootRef = ref<unknown>(null)
onBeforeUnmount(() => {
  isUnmounted = true
})

const rootStyle = computed(() => {
  const style: Record<string, string> = { width: props.width }
  if (props.bgColor) style.background = props.bgColor
  return style
})

const indicatorStyle = computed(() => {
  const style: Record<string, string> = {}
  if (props.activeColor) style.background = props.activeColor
  return style
})

const titleStyle = (item: SidebarItem, index: number) => {
  const style: Record<string, string> = {}
  if (activeIndex.value === index && props.activeColor) style.color = props.activeColor
  else if (activeIndex.value !== index && props.inactiveColor) style.color = props.inactiveColor
  return style
}

const handleClick = (item: SidebarItem, index: number) => {
  if (isUnmounted || !item || item.isDisabled) return
  const key = resolveKey(item, index)
  emit('onClick', key, index, item)
  if (activeIndex.value === index) return
  emit('update:modelValue', key)
  emit('onChange', key, index, item)
}

/** ---------- 键盘操作（H5） ---------- */
/** roving tabindex：选中项可用时为选中项，否则为第一个可用项 */
const focusableIndex = computed(() => {
  const list = normalizedItems.value
  const active = activeIndex.value
  if (active !== -1 && !list[active].isDisabled) return active
  return list.findIndex((item) => !item.isDisabled)
})

const tabIndex = (index: number) => {
  if (normalizedItems.value[index]?.isDisabled) return -1
  return index === focusableIndex.value ? 0 : -1
}

const focusItem = (index: number) => {
  nextTick(() => {
    if (isUnmounted) return
    const raw = rootRef.value as { $el?: HTMLElement } | HTMLElement | null
    const root = raw && '$el' in raw ? raw.$el : (raw as HTMLElement | null)
    const items = root && root.querySelectorAll ? root.querySelectorAll('.see-sidebar__item') : null
    const el = items ? (Array.from(items).find((n) => n.getAttribute('data-index') === String(index)) as HTMLElement | undefined) : undefined
    if (el && typeof el.focus === 'function') el.focus()
  })
}

const handleKeydown = (e: KeyboardEvent, index: number) => {
  // #ifdef H5
  if (isUnmounted) return
  const list = normalizedItems.value
  const item = list[index]
  if (!item) return
  const key = e.key
  if (key === 'Enter' || key === ' ' || key === 'Spacebar') {
    e.preventDefault?.()
    if (e.repeat) return
    handleClick(item, index)
    return
  }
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
  if (target === undefined) return
  handleClick(list[target], target)
  focusItem(target)
  // #endif
}
</script>

<style lang="scss" scoped>
.see-sidebar {
  box-sizing: border-box;
  background: var(--see-bg-color-secondary, #f7f8fa);
  overflow: hidden;
}

.see-sidebar__item {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 96rpx;
  padding: 24rpx 20rpx;
  box-sizing: border-box;
}

.see-sidebar__item--active {
  background: var(--see-bg-color, #fff);
}

.see-sidebar__item--disabled {
  opacity: 0.4;
  pointer-events: none;
}

.see-sidebar__indicator {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 6rpx;
  height: 36rpx;
  border-radius: 0 6rpx 6rpx 0;
  background: var(--see-primary, #3c9cff);
}

.see-sidebar__title {
  flex: 1;
  font-size: 28rpx;
  color: var(--see-text-color, #323233);
  line-height: 1.4;
}

.see-sidebar__item--active .see-sidebar__title {
  font-weight: 600;
  color: var(--see-primary, #3c9cff);
}

.see-sidebar__dot {
  width: 12rpx;
  height: 12rpx;
  margin-left: 8rpx;
  border-radius: 50%;
  background: var(--see-error, #f56c6c);
}

.see-sidebar__badge {
  margin-left: 8rpx;
  min-width: 28rpx;
  height: 28rpx;
  padding: 0 8rpx;
  border-radius: 28rpx;
  background: var(--see-error, #f56c6c);
  display: flex;
  align-items: center;
  justify-content: center;
}

.see-sidebar__badge-text {
  font-size: 20rpx;
  color: var(--see-dark-text, #fff);
  line-height: 1;
}
</style>
