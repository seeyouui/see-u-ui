<template>
  <view class="see-space" :class="spaceClasses" :style="spaceStyle" role="group">
    <slot />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeSpace 间距
 * @description 设置元素之间的间距，支持水平/垂直方向、预设与自定义尺寸、对齐、换行与子项拉伸
 * @tutorial https://www.seeuui.cn/components/space/
 * @property {'horizontal'|'vertical'} direction 间距方向
 * @property {'small'|'middle'|'large'|String|Number} size 间距大小
 * @property {'start'|'end'|'center'|'baseline'|'stretch'} align 交叉轴对齐
 * @property {Boolean} wrap 是否自动换行
 * @property {Boolean} fill 子项是否拉伸填满
 * @property {String} customClass 自定义根节点 class
 */
import { computed } from 'vue'
import type { SeeSpaceProps, SpaceAlign, SpaceSize } from './type'

defineOptions({ name: 'SeeSpace' })

const props = withDefaults(defineProps<SeeSpaceProps>(), {
  direction: 'horizontal',
  size: 'middle',
  align: 'center',
  wrap: false,
  fill: false,
  customClass: ''
})

const SIZE_MAP: Record<string, string> = {
  small: '8rpx',
  middle: '16rpx',
  large: '24rpx'
}

const ALIGN_MAP: Record<SpaceAlign, string> = {
  start: 'flex-start',
  end: 'flex-end',
  center: 'center',
  baseline: 'baseline',
  stretch: 'stretch'
}

const resolveSize = (size: SpaceSize): string => {
  if (typeof size === 'number') return size + 'rpx'
  if (SIZE_MAP[size]) return SIZE_MAP[size]
  return String(size)
}

const spaceClasses = computed(() => {
  return ['see-space--' + props.direction, props.wrap ? 'see-space--wrap' : '', props.fill ? 'see-space--fill' : '', props.customClass].filter(
    Boolean
  )
})

const spaceStyle = computed(() => ({
  display: 'flex',
  flexDirection: (props.direction === 'vertical' ? 'column' : 'row') as 'column' | 'row',
  flexWrap: (props.wrap ? 'wrap' : 'nowrap') as 'wrap' | 'nowrap',
  alignItems: ALIGN_MAP[props.align] || 'center',
  gap: resolveSize(props.size)
}))
</script>

<style lang="scss" scoped>
.see-space {
  box-sizing: border-box;
}

.see-space--fill > * {
  flex: 1;
  min-width: 0;
}
</style>
