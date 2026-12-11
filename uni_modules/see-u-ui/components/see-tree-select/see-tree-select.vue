<template>
  <view class="see-tree-select" :style="rootStyle" role="navigation" aria-label="分类选择">
    <see-sidebar
      class="see-tree-select__sidebar"
      :model-value="mainActiveIndex"
      :items="sidebarItems"
      :width="sidebarWidth"
      :active-color="activeColor || undefined"
      @update:model-value="onNavChange"
      @on-click="onNavClick"
    />

    <scroll-view class="see-tree-select__content" scroll-y :show-scrollbar="false">
      <view
        v-for="child in currentChildren"
        :key="child.id"
        class="see-tree-select__item"
        :class="{
          'see-tree-select__item--active': isChildActive(child.id),
          'see-tree-select__item--disabled': child.isDisabled
        }"
        role="option"
        :aria-selected="isChildActive(child.id) ? 'true' : 'false'"
        :aria-disabled="child.isDisabled ? 'true' : 'false'"
        :aria-label="child.title"
        @tap="onItemClick(child)"
      >
        <text class="see-tree-select__item-title" :style="itemTitleStyle(child)">{{ child.title }}</text>
        <text v-if="isChildActive(child.id)" class="see-tree-select__check" :style="checkStyle">✓</text>
      </view>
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
import { computed } from 'vue'
import SeeSidebar from '../see-sidebar/see-sidebar.vue'
import type { SidebarItem } from '../see-sidebar/type'
import type { SeeTreeSelectProps, SeeTreeSelectEmits, TreeSelectChild } from './type'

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

const rootStyle = computed(() => ({
  height: props.height
}))

const sidebarItems = computed<SidebarItem[]>(() =>
  (props.items || []).map((item, index) => ({
    title: item.title,
    name: index,
    isDisabled: item.isDisabled,
    badge: item.badge,
    dot: item.dot
  }))
)

const safeNavIndex = computed(() => {
  const len = props.items?.length || 0
  if (len <= 0) return 0
  return Math.min(Math.max(0, props.mainActiveIndex), len - 1)
})

const currentChildren = computed<TreeSelectChild[]>(() => {
  const item = props.items?.[safeNavIndex.value]
  return item?.children || []
})

const activeIds = computed<Array<string | number>>(() => {
  const val = props.modelValue
  if (val === undefined || val === null || val === '') return []
  return Array.isArray(val) ? val : [val]
})

const isChildActive = (id: string | number) => activeIds.value.some((v) => v === id)

const resolvedActiveColor = computed(() => props.activeColor || 'var(--see-primary, #2979ff)')

const itemTitleStyle = (child: TreeSelectChild) => {
  if (!isChildActive(child.id)) return {}
  return { color: resolvedActiveColor.value }
}

const checkStyle = computed(() => ({ color: resolvedActiveColor.value }))

const onNavChange = (value: string | number) => {
  const index = typeof value === 'number' ? value : Number(value)
  if (Number.isNaN(index)) return
  emit('update:mainActiveIndex', index)
}

const onNavClick = (value: string | number, index: number) => {
  const item = props.items?.[index]
  if (!item) return
  emit('onClickNav', index, item)
}

const onItemClick = (child: TreeSelectChild) => {
  if (child.isDisabled) return

  let next: Array<string | number>
  if (props.isMultiple) {
    const exists = isChildActive(child.id)
    if (exists) {
      next = activeIds.value.filter((id) => id !== child.id)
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
