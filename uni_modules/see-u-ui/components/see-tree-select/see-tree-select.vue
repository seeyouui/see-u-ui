<template>
  <view ref="rootRef" class="see-tree-select" :style="rootStyle" role="navigation" aria-label="分类选择">
    <see-sidebar
      class="see-tree-select__sidebar"
      :model-value="safeNavIndex"
      :items="sidebarItems"
      :width="sidebarWidth"
      :active-color="activeColor || undefined"
      @update:model-value="onNavChange"
      @on-click="onNavClick"
    />

    <scroll-view
      class="see-tree-select__content"
      scroll-y
      :show-scrollbar="false"
      role="listbox"
      :aria-multiselectable="isMultiple ? 'true' : 'false'"
    >
      <template v-for="(option, index) in renderOptions()" :key="index">
        <view
          v-if="!isPlaceholder(option.child)"
          class="see-tree-select__item"
          :class="{
            'see-tree-select__item--active': option.active,
            'see-tree-select__item--disabled': option.child.isDisabled
          }"
          role="option"
          :aria-selected="option.active ? 'true' : 'false'"
          :aria-disabled="option.child.isDisabled ? 'true' : 'false'"
          :aria-label="option.child.title"
          :data-index="index"
          :tabindex="option.tabIndex"
          @tap="onItemClick(option.child)"
          @keydown="handleKeydown($event, index)"
        >
          <text class="see-tree-select__item-title" :style="option.active ? checkStyle : {}">{{ option.child.title }}</text>
          <text v-if="option.active" class="see-tree-select__check" :style="checkStyle">✓</text>
        </view>
      </template>
      <view v-if="!currentChildren.length" class="see-tree-select__empty">
        <text class="see-tree-select__empty-text">暂无选项</text>
      </view>
    </scroll-view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeTreeSelect 分类选择
 * @description 左侧导航 + 右侧选项的分类选择器，支持单选/多选、徽标与禁用
 * @tutorial https://www.seeuui.cn/components/tree-select/
 * @property {String|Number|Array} modelValue 选中选项 id
 * @property {Number} mainActiveIndex 左侧导航激活索引
 * @property {Array} items 分类数据
 * @property {Boolean} isMultiple 是否多选
 * @property {Number} max 多选上限
 * @property {String} height 高度
 * @property {String} sidebarWidth 左侧宽度
 * @property {String} activeColor 选中色
 * @event {Function} onClickNav 点击导航
 * @event {Function} onClickItem 点击选项
 * @event {Function} onChange 选中变化
 */
import { navigationIndex, focusIndexed } from '../../utils/shared/option-navigation'
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import SeeSidebar from '../see-sidebar/see-sidebar.vue'
import type { SidebarItem } from '../see-sidebar/type'
import type { SeeTreeSelectProps, SeeTreeSelectEmits, TreeSelectChild, TreeSelectItem } from './type'

defineOptions({ name: 'SeeTreeSelect' })

const props = withDefaults(defineProps<SeeTreeSelectProps>(), {
  mainActiveIndex: 0,
  items: () => [],
  isMultiple: false,
  max: 0,
  height: '600rpx',
  sidebarWidth: '180rpx',
  activeColor: ''
})

const emit = defineEmits<SeeTreeSelectEmits>()

let isUnmounted = false
const rootRef = ref<unknown>(null)
onBeforeUnmount(() => {
  isUnmounted = true
})

const NAV_PLACEHOLDER: TreeSelectItem = { title: '', isDisabled: true }
const CHILD_PLACEHOLDER = { title: '', id: '', isDisabled: true } as TreeSelectChild

// items 非数组（null / 字符串 / 对象等）时按空列表处理；null / 非对象的分类替换为禁用占位，保持后续索引不变
const normalizedItems = computed<TreeSelectItem[]>(() =>
  Array.isArray(props.items) ? Array.from(props.items, (item) => (item && typeof item === 'object' ? item : NAV_PLACEHOLDER)) : []
)

const rootStyle = computed(() => ({
  height: props.height
}))

const sidebarItems = computed<SidebarItem[]>(() =>
  normalizedItems.value.map((item, index) => ({
    title: item.title,
    name: index,
    isDisabled: item.isDisabled,
    badge: item.badge,
    dot: item.dot
  }))
)

const safeNavIndex = computed(() => {
  const len = normalizedItems.value.length
  if (len <= 0) return 0
  const raw = props.mainActiveIndex
  // NaN / Infinity 等非有限值按 0 处理，小数向下取整
  const index = typeof raw === 'number' && Number.isFinite(raw) ? Math.floor(raw) : 0
  return Math.min(Math.max(0, index), len - 1)
})

const currentChildren = computed<TreeSelectChild[]>(() => {
  const item = normalizedItems.value[safeNavIndex.value]
  const children = item?.children
  // children 非数组（如字符串、对象）时按空列表处理，避免按字符或键渲染
  if (!Array.isArray(children)) return []
  // null / 非对象的选项保留原索引但隐藏
  return Array.from(children, (child) => (child && typeof child === 'object' ? child : CHILD_PLACEHOLDER))
})

const isPlaceholder = (child: TreeSelectChild) => child === CHILD_PLACEHOLDER

const activeIds = computed<Array<string | number>>(() => {
  const val = props.modelValue
  if (val === undefined || val === null || val === '') return []
  if (Array.isArray(val)) {
    // 单选时 modelValue 误传数组：只取第一个值，避免多个选项同时显示为选中
    return props.isMultiple ? val : val.slice(0, 1)
  }
  return [val]
})

const checkStyle = computed(() => ({ color: props.activeColor || 'var(--see-primary, #2979ff)' }))

const onNavChange = (value: string | number) => {
  const index = typeof value === 'number' ? value : Number(value)
  if (Number.isNaN(index)) return
  emit('update:mainActiveIndex', index)
}

const onNavClick = (value: string | number, index: number) => {
  const item = normalizedItems.value[index]
  if (item === NAV_PLACEHOLDER) return
  if (!item) return
  emit('onClickNav', index, item)
}

const onItemClick = (child: TreeSelectChild) => {
  if (isUnmounted || !child || isPlaceholder(child) || child.isDisabled) return

  let next: Array<string | number>
  if (props.isMultiple) {
    const matches = (id: string | number) => id === child.id || String(id) === String(child.id)
    if (activeIds.value.some(matches)) {
      next = activeIds.value.filter((id) => !matches(id))
    } else {
      if (props.max > 0 && activeIds.value.length >= props.max) {
        emit('onClickItem', child, activeIds.value)
        return
      }
      next = [...activeIds.value, child.id]
    }
    emit('update:modelValue', next)
    emit('onChange', next)
    emit('onClickItem', child, next)
  } else {
    next = [child.id]
    emit('update:modelValue', child.id)
    emit('onChange', child.id)
    emit('onClickItem', child, next)
  }
}
/** ---------- 键盘操作（H5） ---------- */
const isChildDisabled = (index: number) => {
  const child = currentChildren.value[index]
  return !child || isPlaceholder(child) || !!child.isDisabled
}

/** 每次渲染只遍历一次选中值。数字与对应的字符串等价，保留原始 child 和下标用于事件及键盘导航。 */
const renderOptions = () => {
  const children = currentChildren.value
  if (!children.length) return []
  const selected = new Set<string>()
  activeIds.value.forEach((id) => selected.add(String(id)))
  let first = -1
  let checked = -1
  const options = children.map((child, index) => {
    const active = selected.has(String(child.id))
    if (!child.isDisabled) {
      if (first < 0) first = index
      if (active && checked < 0) checked = index
    }
    return { child, active, tabIndex: -1 }
  })
  const target = checked < 0 ? first : checked
  if (target >= 0) options[target].tabIndex = 0
  return options
}

const focusItem = (index: number) => {
  nextTick(() => {
    if (isUnmounted) return
    focusIndexed(rootRef.value, 'see-tree-select__item', index)
  })
}

const handleKeydown = (e: KeyboardEvent, index: number) => {
  // #ifdef H5
  if (isUnmounted || isChildDisabled(index)) return
  const list = currentChildren.value
  const key = e.key
  if (key === 'Enter' || key === ' ' || key === 'Spacebar') {
    e.preventDefault?.()
    if (e.repeat) return
    onItemClick(list[index])
    return
  }
  const target = navigationIndex(e.key, list, index, (_, i) => isChildDisabled(i))
  if (target === undefined) return
  e.preventDefault?.()
  if (target === index) return
  // 方向键只移动焦点，不改变选中项
  focusItem(target)
  // #endif
}
</script>

<style lang="scss" scoped>
.see-tree-select {
  display: flex;
  flex-direction: row;
  width: 100%;
  overflow: hidden;
  background: var(--see-bg-color, #fff);
}

.see-tree-select__sidebar {
  flex-shrink: 0;
  height: 100%;
  overflow-y: auto;
}

.see-tree-select__content {
  flex: 1;
  height: 100%;
  background: var(--see-bg-color, #fff);
}

.see-tree-select__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 96rpx;
  padding: 24rpx 32rpx;
  box-sizing: border-box;
}

.see-tree-select__item--disabled {
  opacity: 0.4;
  pointer-events: none;
}

.see-tree-select__item-title {
  font-size: 28rpx;
  color: var(--see-text-color, #323233);
  line-height: 1.4;
}

.see-tree-select__check {
  font-size: 30rpx;
  font-weight: 600;
  margin-left: 16rpx;
}

.see-tree-select__empty {
  padding: 80rpx 32rpx;
  text-align: center;
}

.see-tree-select__empty-text {
  font-size: 26rpx;
  color: var(--see-tips-color, #969799);
}
</style>
