<template>
  <view
    class="see-fab"
    :class="fabClasses"
    :style="fabStyle"
    role="button"
    :aria-label="resolvedAriaLabel"
    :aria-disabled="isDisabled ? 'true' : 'false'"
    :tabindex="isDisabled ? -1 : 0"
    @tap="handleClick"
    @keydown="handleKeydown"
    @touchstart="onTouchStart"
    @touchmove.stop.prevent="onTouchMove"
    @touchend="onTouchEnd"
    @touchcancel="onTouchEnd"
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
 * @description 页面级悬浮操作按钮，支持贴边位置、可拖拽吸边、主题色、尺寸/形状、图标文字与自定义插槽
 * @tutorial https://www.seeuui.cn/components/fab/
 * @property {'right-bottom'|'left-bottom'|'right-top'|'left-top'} position 预设贴边位置
 * @property {Number} right 距右边距离（px）
 * @property {Number} bottom 距底部距离（px）
 * @property {Number} left 距左边距离（px）
 * @property {Number} top 距顶部距离（px）
 * @property {Boolean} isDraggable 是否可拖拽
 * @property {'x'|'y'|'both'} dragAxis 拖拽轴向
 * @property {Boolean} isMagnet 拖拽结束是否吸边
 * @property {Number} magnetGap 吸边间距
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
 * @event {Function} onDragEnd 拖拽结束
 */
import { computed, ref, watch } from 'vue'
import { getWindowSize, touchPoint, useDragGesture } from '../../utils/shared/drag-gesture'
import type { SeeFabProps, SeeFabEmits, FabPosition, SeeFabDragOffset } from './type'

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
  isDraggable: false,
  dragAxis: 'both',
  isMagnet: true,
  magnetGap: 16,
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

const SIZE_MAP: Record<string, { min: string; pad: string; font: string; gap: string; px: number }> = {
  small: { min: '80rpx', pad: '0 20rpx', font: '28rpx', gap: '8rpx', px: 40 },
  middle: { min: '100rpx', pad: '0 28rpx', font: '36rpx', gap: '10rpx', px: 50 },
  large: { min: '120rpx', pad: '0 32rpx', font: '44rpx', gap: '12rpx', px: 60 }
}

const resolveBaseOffsets = (position: FabPosition) => {
  const style: Record<string, number> = {}
  const hasRight = props.right !== undefined
  const hasLeft = props.left !== undefined
  const hasTop = props.top !== undefined
  const hasBottom = props.bottom !== undefined

  if (hasRight) style.right = props.right as number
  if (hasLeft) style.left = props.left as number
  if (hasTop) style.top = props.top as number
  if (hasBottom) style.bottom = props.bottom as number

  if (!hasRight && !hasLeft) {
    if (position.startsWith('left')) style.left = DEFAULT_GAP
    else style.right = DEFAULT_GAP
  }
  if (!hasTop && !hasBottom) {
    if (position.endsWith('top')) style.top = DEFAULT_GAP
    else style.bottom = DEFAULT_GAP
  }
  return style
}

const toLeftTop = (offsets: Record<string, number>, sizePx: number) => {
  const { width, height } = getWindowSize()
  const left = offsets.left !== undefined ? offsets.left : offsets.right !== undefined ? width - sizePx - offsets.right : DEFAULT_GAP
  const top = offsets.top !== undefined ? offsets.top : offsets.bottom !== undefined ? height - sizePx - offsets.bottom : DEFAULT_GAP
  return { left, top }
}

const dragLeft = ref<number | null>(null)
const dragTop = ref<number | null>(null)
const gesture = useDragGesture(
  props,
  () => emit('onClick'),
  (next) => {
    dragLeft.value = next.x
    dragTop.value = next.y
  }
)
const { dragging } = gesture
const handleClick = () => gesture.handleClick()
const handleKeydown = (event: KeyboardEvent) => gesture.handleKeydown(event)

const sizePx = computed(() => (SIZE_MAP[props.size] || SIZE_MAP.middle).px)

watch(
  () => [props.position, props.left, props.right, props.top, props.bottom, props.isDraggable] as const,
  () => {
    if (!dragging.value) {
      dragLeft.value = null
      dragTop.value = null
    }
  }
)

const fabClasses = computed(() => [
  'see-fab--' + props.type,
  'see-fab--' + props.size,
  'see-fab--' + props.shape,
  props.text ? 'see-fab--with-text' : '',
  props.isDisabled ? 'see-fab--disabled' : '',
  props.isDraggable ? 'see-fab--draggable' : '',
  dragging.value ? 'see-fab--dragging' : ''
])

const fabStyle = computed(() => {
  const sizeToken = SIZE_MAP[props.size] || SIZE_MAP.middle
  const style: Record<string, string> = {
    zIndex: String(props.zIndex),
    minWidth: sizeToken.min,
    minHeight: sizeToken.min,
    padding: props.text ? sizeToken.pad : '0',
    fontSize: sizeToken.font,
    gap: sizeToken.gap,
    background: props.bgColor || TYPE_BG[props.type] || TYPE_BG.primary,
    color: props.color || 'var(--see-dark-text, #fff)'
  }

  if (dragLeft.value !== null && dragTop.value !== null) {
    style.left = dragLeft.value + 'px'
    style.top = dragTop.value + 'px'
    style.right = 'auto'
    style.bottom = 'auto'
  } else {
    const base = resolveBaseOffsets(props.position)
    if (base.left !== undefined) style.left = base.left + 'px'
    if (base.right !== undefined) style.right = base.right + 'px'
    if (base.top !== undefined) style.top = base.top + 'px'
    if (base.bottom !== undefined) style.bottom = base.bottom + 'px'
  }
  return style
})

const resolvedAriaLabel = computed(() => props.ariaLabel || props.text || '悬浮按钮')

const onTouchStart = (e: TouchEvent) => {
  if (gesture.isUnmounted || !props.isDraggable || props.isDisabled) return
  const p = touchPoint(e)
  if (!p) return
  const base = resolveBaseOffsets(props.position)
  const current = dragLeft.value !== null && dragTop.value !== null ? { left: dragLeft.value, top: dragTop.value } : toLeftTop(base, sizePx.value)
  gesture.begin(p, current.left, current.top)
}

const onTouchMove = (e: TouchEvent) => {
  if (gesture.isUnmounted || props.isDisabled || !dragging.value || !props.isDraggable) return
  const delta = gesture.delta(e)
  if (!delta) return

  const { width, height } = getWindowSize()
  const maxLeft = Math.max(0, width - sizePx.value)
  const maxTop = Math.max(0, height - sizePx.value)
  const next = gesture.position(delta, props.dragAxis)
  next.x = Math.min(maxLeft, Math.max(0, next.x))
  next.y = Math.min(maxTop, Math.max(0, next.y))
  gesture.schedule(next)
}

const buildOffset = (left: number, top: number): SeeFabDragOffset => {
  const { width, height } = getWindowSize()
  return {
    left,
    top,
    right: Math.max(0, width - sizePx.value - left),
    bottom: Math.max(0, height - sizePx.value - top)
  }
}

const onTouchEnd = () => {
  if (!gesture.finish()) return
  if (!props.isDraggable) return

  let left = dragLeft.value
  let top = dragTop.value
  if (left === null || top === null) return

  if (props.isMagnet && (props.dragAxis === 'both' || props.dragAxis === 'x')) {
    const { width } = getWindowSize()
    const gap = props.magnetGap
    const center = left + sizePx.value / 2
    left = center < width / 2 ? gap : Math.max(gap, width - sizePx.value - gap)
    dragLeft.value = left
  }

  emit('onDragEnd', buildOffset(left, top))
}

watch(
  () => props.isDisabled || !props.isDraggable,
  (blocked) => {
    if (!blocked) return
    // 禁用或关闭拖拽时取消待执行的位置帧并结束当前拖拽
    gesture.cancel()
  }
)
</script>

<style lang="scss" scoped>
.see-fab {
  position: fixed;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--see-fab-shadow, 0 8rpx 24rpx rgba(0, 0, 0, 0.18));
  transition:
    opacity 0.2s ease,
    transform 0.2s ease,
    left 0.2s ease,
    top 0.2s ease,
    right 0.2s ease,
    bottom 0.2s ease;
}

.see-fab--draggable {
  touch-action: none;
}

.see-fab--dragging {
  transition: none;
  opacity: 0.92;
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

.see-fab:active:not(.see-fab--disabled):not(.see-fab--dragging) {
  transform: scale(0.96);
  opacity: 0.92;
}
</style>
