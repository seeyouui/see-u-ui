<template>
  <view
    class="see-drag"
    :class="rootClass"
    :style="rootStyle"
    role="button"
    :aria-label="ariaLabel"
    :aria-disabled="isDisabled ? 'true' : 'false'"
    :tabindex="isDisabled ? -1 : 0"
    @tap="handleClick"
    @keydown="handleKeydown"
    @touchstart="onTouchStart"
    @touchmove.stop.prevent="onTouchMove"
    @touchend="onTouchEnd"
    @touchcancel="onTouchEnd"
  >
    <slot />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeDrag 拖拽
 * @description 通用拖拽容器：轴向限制、边界、松手吸边与受控 offset
 * @tutorial https://www.seeuui.cn/components/drag/
 */
import { computed, ref, watch } from 'vue'
import { getWindowSize, touchPoint, useDragGesture } from '../../utils/shared/drag-gesture'
import type { DragBoundary, DragOffset, SeeDragEmits, SeeDragProps } from './type'

defineOptions({ name: 'SeeDrag' })

const props = withDefaults(defineProps<SeeDragProps>(), {
  direction: 'both',
  isAttract: false,
  boundary: () => ({ top: 0, left: 0, right: 0, bottom: 0 }),
  left: 24,
  top: 120,
  zIndex: 90,
  isDisabled: false,
  ariaLabel: '可拖拽区域'
})

const emit = defineEmits<SeeDragEmits>()

const size = computed(() => ({
  width: props.width ?? 48,
  height: props.height ?? 48
}))

const boundaryPad = computed<Required<DragBoundary>>(() => ({
  top: props.boundary?.top ?? 0,
  left: props.boundary?.left ?? 0,
  right: props.boundary?.right ?? 0,
  bottom: props.boundary?.bottom ?? 0
}))

const resolveInitial = (): DragOffset => ({
  x: props.left,
  y: props.top
})

const innerOffset = ref<DragOffset>(props.offset ? { ...props.offset } : resolveInitial())
const gesture = useDragGesture(
  props,
  () => emit('onClick'),
  (next) => {
    innerOffset.value = next
    emit('update:offset', next)
    emit('onDrag', next)
  }
)
const { dragging } = gesture
const handleClick = () => gesture.handleClick()
const handleKeydown = (event: KeyboardEvent) => gesture.handleKeydown(event)

watch(
  () => props.offset,
  (val) => {
    if (!val || dragging.value) return
    if (val.x === innerOffset.value.x && val.y === innerOffset.value.y) return
    innerOffset.value = { x: val.x, y: val.y }
  },
  { deep: true }
)

watch(
  () => [props.left, props.top] as const,
  () => {
    if (props.offset || dragging.value) return
    innerOffset.value = resolveInitial()
  }
)

const canDrag = computed(() => !props.isDisabled && props.direction !== 'lock')

const rootClass = computed(() => [
  canDrag.value ? 'see-drag--draggable' : '',
  dragging.value ? 'see-drag--dragging' : '',
  props.isDisabled ? 'see-drag--disabled' : ''
])

const rootStyle = computed(() => ({
  zIndex: String(props.zIndex),
  left: innerOffset.value.x + 'px',
  top: innerOffset.value.y + 'px'
}))

const clampOffset = (x: number, y: number): DragOffset => {
  const { width, height } = getWindowSize()
  const pad = boundaryPad.value
  const w = size.value.width
  const h = size.value.height
  const minX = pad.left
  const minY = pad.top
  const maxX = Math.max(minX, width - w - pad.right)
  const maxY = Math.max(minY, height - h - pad.bottom)
  return {
    x: Math.min(maxX, Math.max(minX, x)),
    y: Math.min(maxY, Math.max(minY, y))
  }
}

const applyAttract = (offset: DragOffset): DragOffset => {
  if (!props.isAttract) return offset
  const { width } = getWindowSize()
  const pad = boundaryPad.value
  const w = size.value.width
  const center = offset.x + w / 2
  const nextX = center < width / 2 ? pad.left : Math.max(pad.left, width - w - pad.right)
  return { x: nextX, y: offset.y }
}

watch(canDrag, (allowed) => {
  if (!allowed) gesture.cancel()
})

const onTouchStart = (e: TouchEvent) => {
  if (!canDrag.value) return
  const p = touchPoint(e)
  if (!p) return
  gesture.begin(p, innerOffset.value.x, innerOffset.value.y)
  emit('onDragStart', { ...innerOffset.value })
}

const onTouchMove = (e: TouchEvent) => {
  if (!dragging.value || !canDrag.value) return
  const delta = gesture.delta(e)
  if (!delta) return
  const next = gesture.position(delta, props.direction)
  gesture.schedule(clampOffset(next.x, next.y))
}

const onTouchEnd = () => {
  if (!gesture.finish()) return
  let next = clampOffset(innerOffset.value.x, innerOffset.value.y)
  next = applyAttract(next)
  innerOffset.value = next
  emit('update:offset', next)
  emit('onDragEnd', next)
}
</script>

<style lang="scss" scoped>
.see-drag {
  position: fixed;
  display: inline-flex;
  max-width: 100vw;
  max-height: 100vh;
}

.see-drag--draggable {
  touch-action: none;
}

.see-drag--dragging {
  opacity: 0.92;
}

.see-drag--disabled {
  opacity: 0.5;
  pointer-events: none;
}
</style>
