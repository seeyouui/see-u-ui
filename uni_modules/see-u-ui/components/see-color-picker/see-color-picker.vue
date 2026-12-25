<template>
  <view
    class="see-color-picker"
    :class="{ 'see-color-picker--disabled': isDisabled }"
    :style="rootStyle"
    role="group"
    :aria-label="ariaLabel"
    :aria-disabled="isDisabled ? 'true' : 'false'"
  >
    <view
      class="see-color-picker__panel"
      :style="panelStyle"
      role="slider"
      aria-label="饱和度与明度"
      :aria-valuetext="`饱和度 ${Math.round(hsv.s)}%，明度 ${Math.round(hsv.v)}%`"
      :aria-disabled="isDisabled ? 'true' : 'false'"
      :tabindex="isDisabled ? -1 : 0"
      @keydown="onPanelKeydown"
      @touchcancel.stop="onTouchEnd"
      @touchstart.stop="onPanelStart"
      @touchmove.stop.prevent="onPanelMove"
      @touchend.stop="onTouchEnd"
      @mousedown="onPanelMouseDown"
    >
      <view class="see-color-picker__panel-bg" :style="{ background: hueColor }" />
      <view class="see-color-picker__panel-white" />
      <view class="see-color-picker__panel-black" />
      <view class="see-color-picker__cursor" :style="panelCursorStyle" />
    </view>

    <view v-if="isShowHue" class="see-color-picker__bar-wrap">
      <view
        class="see-color-picker__bar see-color-picker__bar--hue"
        role="slider"
        aria-label="色相"
        aria-orientation="horizontal"
        aria-valuemin="0"
        aria-valuemax="360"
        :aria-valuenow="Math.round(hsv.h)"
        :aria-disabled="isDisabled ? 'true' : 'false'"
        :tabindex="isDisabled ? -1 : 0"
        @keydown="onHueKeydown"
        @touchcancel.stop="onTouchEnd"
        @touchstart.stop="onHueStart"
        @touchmove.stop.prevent="onHueMove"
        @touchend.stop="onTouchEnd"
        @mousedown="onHueMouseDown"
      >
        <view class="see-color-picker__thumb" :style="hueThumbStyle" />
      </view>
    </view>

    <view v-if="isShowAlpha" class="see-color-picker__bar-wrap">
      <view
        class="see-color-picker__bar see-color-picker__bar--alpha"
        role="slider"
        aria-label="透明度"
        aria-orientation="horizontal"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="Math.round(hsv.a * 100)"
        :aria-disabled="isDisabled ? 'true' : 'false'"
        :tabindex="isDisabled ? -1 : 0"
        :style="alphaBarStyle"
        @keydown="onAlphaKeydown"
        @touchcancel.stop="onTouchEnd"
        @touchstart.stop="onAlphaStart"
        @touchmove.stop.prevent="onAlphaMove"
        @touchend.stop="onTouchEnd"
        @mousedown="onAlphaMouseDown"
      >
        <view class="see-color-picker__thumb" :style="alphaThumbStyle" />
      </view>
    </view>

    <view class="see-color-picker__preview">
      <view class="see-color-picker__swatch" :style="{ background: previewColor }" />
      <text class="see-color-picker__hex">{{ displayHex }}</text>
    </view>

    <view v-if="swatches && swatches.length" class="see-color-picker__swatches">
      <view
        v-for="(c, i) in swatches"
        :key="i"
        class="see-color-picker__swatch-item"
        :style="{ background: c }"
        role="button"
        :aria-label="c"
        :aria-disabled="isDisabled ? 'true' : 'false'"
        :tabindex="isDisabled ? -1 : 0"
        @tap="pickSwatch(c)"
        @keydown="onSwatchKeydown($event, c)"
      />
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeColorPicker 颜色选择器
 * @description HSV 面板 + 色相/透明度条，输出 hex；跨端触摸，无 canvas 依赖
 * @tutorial https://www.seeuui.cn/components/color-picker/
 */
import { computed, getCurrentInstance, onBeforeUnmount, ref, watch } from 'vue'
import { raf, cancelRaf, type RafHandle } from '../../utils/shared/raf'
import type { SeeColorPickerProps, SeeColorPickerEmits } from './type'
import { clamp, hexFromHsv, hsvFromHex, type Hsv } from './color'

defineOptions({ name: 'SeeColorPicker' })

const props = withDefaults(defineProps<SeeColorPickerProps>(), {
  modelValue: '#3c9cff',
  isShowHue: true,
  isShowAlpha: false,
  swatches: () => [],
  width: '100%',
  panelHeight: 160,
  isDisabled: false,
  ariaLabel: '颜色选择器'
})

const emit = defineEmits<SeeColorPickerEmits>()
const instance = getCurrentInstance()

const hsv = ref<Hsv>(hsvFromHex(props.modelValue))
let dragging: 'panel' | 'hue' | 'alpha' | null = null
/** 卸载标记：防止异步测量/待执行帧在卸载后继续写状态或 emit */
let isUnmounted = false
/** 当前挂在 window 上的鼠标拖拽监听清理函数 */
let detachMouse: (() => void) | null = null

const releaseMouse = () => {
  if (detachMouse) {
    const fn = detachMouse
    detachMouse = null
    fn()
  }
}

watch(
  () => props.modelValue,
  (v) => {
    if (!v) return
    const next = hsvFromHex(v, hsv.value)
    if (
      Math.abs(next.h - hsv.value.h) > 0.5 ||
      Math.abs(next.s - hsv.value.s) > 0.5 ||
      Math.abs(next.v - hsv.value.v) > 0.5 ||
      Math.abs(next.a - hsv.value.a) > 0.01
    ) {
      hsv.value = next
    }
  }
)

const widthCss = computed(() => (typeof props.width === 'number' ? props.width + 'px' : props.width))
const panelHeightCss = computed(() => (typeof props.panelHeight === 'number' ? props.panelHeight + 'px' : props.panelHeight))
const rootStyle = computed(() => ({ width: widthCss.value }))
const panelStyle = computed(() => ({ height: panelHeightCss.value }))

const hueColor = computed(() => hexFromHsv({ h: hsv.value.h, s: 100, v: 100, a: 1 }))
const previewColor = computed(() => hexFromHsv(hsv.value, props.isShowAlpha))
const displayHex = computed(() => hexFromHsv(hsv.value, props.isShowAlpha).toUpperCase())

const panelCursorStyle = computed(() => ({
  left: hsv.value.s + '%',
  top: 100 - hsv.value.v + '%'
}))
const hueThumbStyle = computed(() => ({ left: (hsv.value.h / 360) * 100 + '%' }))
const alphaThumbStyle = computed(() => ({ left: hsv.value.a * 100 + '%' }))
const alphaBarStyle = computed(() => {
  const solid = hexFromHsv({ ...hsv.value, a: 1 })
  return {
    backgroundImage:
      'linear-gradient(to right, transparent, ' +
      solid +
      '), linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)',
    backgroundSize: '100% 100%, 12px 12px, 12px 12px, 12px 12px, 12px 12px',
    backgroundPosition: '0 0, 0 0, 0 6px, 6px -6px, -6px 0'
  }
})

const emitValue = (finish = false) => {
  const hex = hexFromHsv(hsv.value, props.isShowAlpha)
  emit('update:modelValue', hex)
  emit('onChange', hex)
  if (finish) emit('onFinish', hex)
}

const queryRect = (selector: string): Promise<{ left: number; top: number; width: number; height: number } | null> => {
  return new Promise((resolve) => {
    try {
      // #ifdef H5
      if (typeof document !== 'undefined') {
        const root = (instance?.proxy as any)?.$el as HTMLElement | undefined
        const el = root?.querySelector?.(selector) as HTMLElement | null
        if (el) {
          const r = el.getBoundingClientRect()
          resolve({ left: r.left, top: r.top, width: r.width, height: r.height })
          return
        }
      }
      // #endif
      uni
        .createSelectorQuery()
        .in(instance)
        .select(selector)
        .boundingClientRect((rect: any) => {
          if (rect && rect.width) resolve(rect)
          else resolve(null)
        })
        .exec()
    } catch {
      resolve(null)
    }
  })
}

/**
 * 读取指针坐标。触摸事件触点为空（或坐标缺失）时返回 null，避免回退到事件对象本身
 * 把颜色错误地跳到 (0, 0)；鼠标事件直接读取 clientX/clientY（兼容 pageX/pageY）。
 */
const clientPoint = (e: any): { x: number; y: number } | null => {
  if (!e) return null
  let t: any = e
  if (e.touches !== undefined || e.changedTouches !== undefined) {
    t = e.touches && e.touches.length ? e.touches[0] : e.changedTouches && e.changedTouches.length ? e.changedTouches[0] : null
    if (!t) return null
  }
  const x = t.clientX ?? t.pageX ?? t.x
  const y = t.clientY ?? t.pageY ?? t.y
  if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) return null
  return { x, y }
}

const canInteract = () => !isUnmounted && !props.isDisabled

const updatePanel = async (e: any) => {
  if (!canInteract()) return
  const point = clientPoint(e)
  if (!point) return
  const rect = await queryRect('.see-color-picker__panel')
  if (!canInteract() || !rect || !rect.width || !rect.height) return
  const { x, y } = point
  const s = clamp(((x - rect.left) / rect.width) * 100, 0, 100)
  const v = clamp(100 - ((y - rect.top) / rect.height) * 100, 0, 100)
  hsv.value = { ...hsv.value, s, v }
  emitValue()
}

const updateHue = async (e: any) => {
  if (!canInteract()) return
  const point = clientPoint(e)
  if (!point) return
  const rect = await queryRect('.see-color-picker__bar--hue')
  if (!canInteract() || !rect || !rect.width) return
  const { x } = point
  const h = clamp(((x - rect.left) / rect.width) * 360, 0, 360)
  hsv.value = { ...hsv.value, h }
  emitValue()
}

const updateAlpha = async (e: any) => {
  if (!canInteract()) return
  const point = clientPoint(e)
  if (!point) return
  const rect = await queryRect('.see-color-picker__bar--alpha')
  if (!canInteract() || !rect || !rect.width) return
  const { x } = point
  const a = clamp((x - rect.left) / rect.width, 0, 1)
  hsv.value = { ...hsv.value, a }
  emitValue()
}

/** Coalesce color drag updates to one frame; snapshot coords (touch objects may be recycled). */
let moveRaf: RafHandle = 0
let pendingKind: 'panel' | 'hue' | 'alpha' | null = null
let pendingX = 0
let pendingY = 0
let inflight: Promise<void> | null = null

const cancelMoveRaf = () => {
  if (moveRaf) {
    cancelRaf(moveRaf)
    moveRaf = 0
  }
}

const flushPendingMove = async () => {
  moveRaf = 0
  const kind = pendingKind
  pendingKind = null
  if (isUnmounted) return
  if (!kind) {
    if (inflight) await inflight
    return
  }
  const point = { clientX: pendingX, clientY: pendingY }
  const run = (async () => {
    if (kind === 'panel') await updatePanel(point)
    else if (kind === 'hue') await updateHue(point)
    else await updateAlpha(point)
  })()
  inflight = run
  await run
  if (inflight === run) inflight = null
}

const scheduleMove = (kind: 'panel' | 'hue' | 'alpha', e: any) => {
  if (!canInteract()) return
  const point = clientPoint(e)
  if (!point) return
  const { x, y } = point
  pendingKind = kind
  pendingX = x
  pendingY = y
  if (moveRaf) return
  moveRaf = raf(() => {
    flushPendingMove()
  })
}

const onPanelStart = (e: any) => {
  if (!canInteract() || !clientPoint(e)) return
  dragging = 'panel'
  updatePanel(e)
}
const onPanelMove = (e: any) => {
  if (dragging === 'panel') scheduleMove('panel', e)
}
const onHueStart = (e: any) => {
  if (!canInteract() || !clientPoint(e)) return
  dragging = 'hue'
  updateHue(e)
}
const onHueMove = (e: any) => {
  if (dragging === 'hue') scheduleMove('hue', e)
}
const onAlphaStart = (e: any) => {
  if (!canInteract() || !clientPoint(e)) return
  dragging = 'alpha'
  updateAlpha(e)
}
const onAlphaMove = (e: any) => {
  if (dragging === 'alpha') scheduleMove('alpha', e)
}
const onTouchEnd = async () => {
  if (isUnmounted) return
  if (dragging) {
    cancelMoveRaf()
    await flushPendingMove()
    dragging = null
    emitValue(true)
  }
}

const bindMouse = (kind: 'panel' | 'hue' | 'alpha', move: (e: any) => void) => (e: any) => {
  if (props.isDisabled || typeof window === 'undefined') return
  // 上一次拖拽若未收到 mouseup，先移除旧监听，避免重复挂载
  releaseMouse()
  dragging = kind
  move(e)
  const onMove = (ev: MouseEvent) => scheduleMove(kind, ev)
  const onUp = () => {
    releaseMouse()
    onTouchEnd()
  }
  detachMouse = () => {
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('mouseup', onUp)
  }
  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', onUp)
}

const onPanelMouseDown = bindMouse('panel', updatePanel)
const onHueMouseDown = bindMouse('hue', updateHue)
const onAlphaMouseDown = bindMouse('alpha', updateAlpha)

const pickSwatch = (c: string) => {
  if (!canInteract()) return
  hsv.value = hsvFromHex(c, hsv.value)
  emitValue(true)
}

/** 键盘调整后同步 v-model 并触发 onChange / onFinish */
const commitKeyboard = () => {
  emitValue()
  emitValue(true)
}

const arrowDelta = (key: string, step: number): number | null => {
  if (key === 'ArrowLeft' || key === 'ArrowDown') return -step
  if (key === 'ArrowRight' || key === 'ArrowUp') return step
  return null
}

const onPanelKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (!canInteract()) return
  const key = e.key
  const step = e.shiftKey ? 10 : 1
  let { s, v } = hsv.value
  if (key === 'ArrowLeft') s -= step
  else if (key === 'ArrowRight') s += step
  else if (key === 'ArrowUp') v += step
  else if (key === 'ArrowDown') v -= step
  else if (key === 'Home') s = 0
  else if (key === 'End') s = 100
  else return
  e.preventDefault?.()
  hsv.value = { ...hsv.value, s: clamp(s, 0, 100), v: clamp(v, 0, 100) }
  commitKeyboard()
  // #endif
}

const onHueKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (!canInteract()) return
  const step = e.shiftKey ? 10 : 1
  let h = hsv.value.h
  const delta = arrowDelta(e.key, step)
  if (delta !== null) h += delta
  else if (e.key === 'Home') h = 0
  else if (e.key === 'End') h = 360
  else return
  e.preventDefault?.()
  hsv.value = { ...hsv.value, h: clamp(h, 0, 360) }
  commitKeyboard()
  // #endif
}

const onAlphaKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (!canInteract()) return
  const step = (e.shiftKey ? 10 : 1) / 100
  let a = hsv.value.a
  const delta = arrowDelta(e.key, step)
  if (delta !== null) a += delta
  else if (e.key === 'Home') a = 0
  else if (e.key === 'End') a = 1
  else return
  e.preventDefault?.()
  hsv.value = { ...hsv.value, a: Math.round(clamp(a, 0, 1) * 1000) / 1000 }
  commitKeyboard()
  // #endif
}

const onSwatchKeydown = (e: KeyboardEvent, c: string) => {
  // #ifdef H5
  if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
    e.preventDefault?.()
    pickSwatch(c)
  }
  // #endif
}

watch(
  () => props.isDisabled,
  (disabled) => {
    if (!disabled) return
    // 禁用时终止进行中的拖拽并移除 window 鼠标监听
    releaseMouse()
    cancelMoveRaf()
    pendingKind = null
    dragging = null
  }
)

onBeforeUnmount(() => {
  isUnmounted = true
  releaseMouse()
  cancelMoveRaf()
  pendingKind = null
  dragging = null
})
</script>

<style lang="scss" scoped>
.see-color-picker {
  box-sizing: border-box;
  user-select: none;
}
.see-color-picker--disabled {
  opacity: 0.5;
  pointer-events: none;
}
.see-color-picker__panel {
  position: relative;
  width: 100%;
  border-radius: 12rpx;
  overflow: hidden;
  touch-action: none;
}
.see-color-picker__panel-bg,
.see-color-picker__panel-white,
.see-color-picker__panel-black {
  position: absolute;
  inset: 0;
}
.see-color-picker__panel-white {
  background: linear-gradient(to right, #fff, rgba(255, 255, 255, 0));
}
.see-color-picker__panel-black {
  background: linear-gradient(to top, #000, rgba(0, 0, 0, 0));
}
.see-color-picker__cursor {
  position: absolute;
  width: 20rpx;
  height: 20rpx;
  border: 4rpx solid #fff;
  border-radius: 50%;
  box-shadow: 0 0 4rpx rgba(0, 0, 0, 0.35);
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 2;
}
.see-color-picker__bar-wrap {
  margin-top: 20rpx;
}
.see-color-picker__bar {
  position: relative;
  height: 24rpx;
  border-radius: 12rpx;
  touch-action: none;
}
.see-color-picker__bar--hue {
  background: linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%);
}
.see-color-picker__thumb {
  position: absolute;
  top: 50%;
  width: 28rpx;
  height: 28rpx;
  border: 4rpx solid #fff;
  border-radius: 50%;
  box-shadow: 0 0 4rpx rgba(0, 0, 0, 0.35);
  transform: translate(-50%, -50%);
  background: transparent;
  pointer-events: none;
}
.see-color-picker__preview {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 20rpx;
}
.see-color-picker__swatch {
  width: 48rpx;
  height: 48rpx;
  border-radius: 8rpx;
  border: 1px solid var(--see-border-color, #ebedf0);
  flex-shrink: 0;
}
.see-color-picker__hex {
  font-size: 26rpx;
  color: var(--see-main-color, #323233);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}
.see-color-picker__swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 20rpx;
}
.see-color-picker__swatch-item {
  width: 44rpx;
  height: 44rpx;
  border-radius: 8rpx;
  border: 1px solid var(--see-border-color, #ebedf0);
}
</style>
