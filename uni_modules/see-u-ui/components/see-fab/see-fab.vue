<template>
  <view
    class="see-fab"
    :class="fabClasses"
    :style="fabStyle"
    role="button"
    :aria-label="resolvedAriaLabel"
    :aria-disabled="isDisabled ? 'true' : 'false'"
    @tap="handleClick"
  >
    <slot v-if="isCustom || $slots.default" />
    <template v-else>
      <text v-if="icon" class="see-fab__icon">{{ icon }}</text>
      <text v-if="text" class="see-fab__text">{{ text }}</text>
    </template>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeFab 悬浮按钮
 * @description 页面级悬浮操作按钮，支持贴边位置、主题色、尺寸/形状、图标文字与自定义插槽
 * @tutorial https://www.seeuui.cn/components/fab/
 * @property {'right-bottom'|'left-bottom'|'right-top'|'left-top'} position 预设贴边位置
 * @property {Number} right 距右边距离（px）
 * @property {Number} bottom 距底部距离（px）
 * @property {Number} left 距左边距离（px）
 * @property {Number} top 距顶部距离（px）
 * @property {String} icon 图标
 * @property {String} text 文字
 * @property {'primary'|'success'|'warning'|'error'|'info'} type 主题类型
 * @property {'small'|'middle'|'large'} size 尺寸
 * @property {'circle'|'square'} shape 形状
 * @property {Number} zIndex 层级
 * @property {Boolean} isDisabled 是否禁用
 * @property {String} bgColor 自定义背景色
 * @property {String} color 自定义前景色
 * @property {String} ariaLabel 无障碍标签
 * @property {Boolean} isCustom 是否纯插槽
 * @event {Function} onClick 点击
 */
import { computed } from 'vue'
import type { SeeFabProps, SeeFabEmits, FabPosition } from './type'

defineOptions({ name: 'SeeFab' })

const props = withDefaults(defineProps<SeeFabProps>(), {
  position: 'right-bottom',
  icon: '+',
  text: '',
  type: 'primary',
  size: 'middle',
  shape: 'circle',
  zIndex: 999,
  isDisabled: false,
  bgColor: '',
  color: '',
  ariaLabel: '',
  isCustom: false
})

const emit = defineEmits<SeeFabEmits>()

const DEFAULT_GAP = 20

const TYPE_BG: Record<string, string> = {
  primary: 'var(--see-primary, #3c9cff)',
  success: 'var(--see-success, #5ac725)',
  warning: 'var(--see-warning, #f9ae3d)',
  error: 'var(--see-error, #f56c6c)',
  info: 'var(--see-info, #909399)'
}

const SIZE_MAP: Record<string, { min: string; pad: string; font: string; gap: string }> = {
  small: { min: '80rpx', pad: '0 20rpx', font: '28rpx', gap: '8rpx' },
  middle: { min: '100rpx', pad: '0 28rpx', font: '36rpx', gap: '10rpx' },
  large: { min: '120rpx', pad: '0 32rpx', font: '44rpx', gap: '12rpx' }
}

const resolveOffsets = (position: FabPosition) => {
  const style: Record<string, string> = {}
  const hasRight = props.right !== undefined
  const hasLeft = props.left !== undefined
  const hasTop = props.top !== undefined
  const hasBottom = props.bottom !== undefined

  if (hasRight) style.right = props.right + 'px'
  if (hasLeft) style.left = props.left + 'px'
  if (hasTop) style.top = props.top + 'px'
  if (hasBottom) style.bottom = props.bottom + 'px'

  if (!hasRight && !hasLeft) {
    if (position.startsWith('left')) style.left = DEFAULT_GAP + 'px'
    else style.right = DEFAULT_GAP + 'px'
  }
  if (!hasTop && !hasBottom) {
    if (position.endsWith('top')) style.top = DEFAULT_GAP + 'px'
    else style.bottom = DEFAULT_GAP + 'px'
  }
  return style
}

const fabClasses = computed(() => [
  'see-fab--' + props.type,
  'see-fab--' + props.size,
  'see-fab--' + props.shape,
  props.text ? 'see-fab--with-text' : '',
  props.isDisabled ? 'see-fab--disabled' : ''
])

const fabStyle = computed(() => {
  const sizeToken = SIZE_MAP[props.size] || SIZE_MAP.middle
  const style: Record<string, string> = {
    ...resolveOffsets(props.position),
    zIndex: String(props.zIndex),
    minWidth: sizeToken.min,
    minHeight: sizeToken.min,
    padding: props.text ? sizeToken.pad : '0',
    fontSize: sizeToken.font,
    gap: sizeToken.gap,
    background: props.bgColor || TYPE_BG[props.type] || TYPE_BG.primary,
    color: props.color || 'var(--see-dark-text, #fff)'
  }
  return style
})

const resolvedAriaLabel = computed(() => props.ariaLabel || props.text || '悬浮按钮')

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}
</script>

<style lang="scss" scoped>
.see-fab {
  position: fixed;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.18);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.see-fab--circle {
  border-radius: 9999px;
}

.see-fab--square {
  border-radius: 20rpx;
}

.see-fab--with-text {
  padding-left: 28rpx;
  padding-right: 28rpx;
}

.see-fab--disabled {
  opacity: 0.45;
  pointer-events: none;
}

.see-fab__icon {
  line-height: 1;
  font-size: inherit;
}

.see-fab__text {
  line-height: 1;
  font-size: 28rpx;
  white-space: nowrap;
}

.see-fab:active:not(.see-fab--disabled) {
  transform: scale(0.96);
  opacity: 0.92;
}
</style>
