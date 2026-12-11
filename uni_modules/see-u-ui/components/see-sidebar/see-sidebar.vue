<template>
  <view class="see-sidebar" :style="rootStyle" role="tablist" aria-orientation="vertical" aria-label="侧边导航">
    <view
      v-for="(item, index) in items"
      :key="resolveKey(item, index)"
      class="see-sidebar__item"
      :class="{
        'see-sidebar__item--active': isActive(item, index),
        'see-sidebar__item--disabled': item.isDisabled
      }"
      role="tab"
      :aria-selected="isActive(item, index) ? 'true' : 'false'"
      :aria-disabled="item.isDisabled ? 'true' : 'false'"
      :aria-label="item.title"
      @tap="handleClick(item, index)"
    >
      <view v-if="showIndicator && isActive(item, index)" class="see-sidebar__indicator" :style="indicatorStyle" />
      <text class="see-sidebar__title" :style="titleStyle(item, index)">{{ item.title }}</text>
      <view v-if="item.dot" class="see-sidebar__dot" />
      <view v-else-if="item.badge !== undefined && item.badge !== null && item.badge !== ''" class="see-sidebar__badge">
        <text class="see-sidebar__badge-text">{{ item.badge }}</text>
      </view>
    </view>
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
import { computed } from 'vue'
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

const resolveKey = (item: SidebarItem, index: number) => (item.name !== undefined && item.name !== null ? item.name : index)

const isActive = (item: SidebarItem, index: number) => {
  const key = resolveKey(item, index)
  return props.modelValue === key || props.modelValue === index
}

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
  if (isActive(item, index) && props.activeColor) style.color = props.activeColor
  else if (!isActive(item, index) && props.inactiveColor) style.color = props.inactiveColor
  return style
}

const handleClick = (item: SidebarItem, index: number) => {
  if (item.isDisabled) return
  const key = resolveKey(item, index)
  emit('onClick', key, index, item)
  if (props.modelValue === key || props.modelValue === index) return
  emit('update:modelValue', key)
  emit('onChange', key, index, item)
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
