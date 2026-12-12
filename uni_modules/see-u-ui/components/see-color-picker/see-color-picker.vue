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
        :style="alphaBarStyle"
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
        :aria-label="c"
        @tap="pickSwatch(c)"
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
import { computed, getCurrentInstance, ref, watch } from 'vue'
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

const clientPoint = (e: any) => {
  const t = e.touches?.[0] || e.changedTouches?.[0] || e
  return { x: t.clientX ?? t.pageX ?? t.x ?? 0, y: t.clientY ?? t.pageY ?? t.y ?? 0 }
}

const updatePanel = async (e: any) => {
  if (props.isDisabled) return
  const rect = await queryRect('.see-color-picker__panel')
  if (!rect || !rect.width) return
  const { x, y } = clientPoint(e)
  const s = clamp(((x - rect.left) / rect.width) * 100, 0, 100)
  const v = clamp(100 - ((y - rect.top) / rect.height) * 100, 0, 100)
  hsv.value = { ...hsv.value, s, v }
  emitValue()
}

const updateHue = async (e: any) => {
  if (props.isDisabled) return
  const rect = await queryRect('.see-color-picker__bar--hue')
  if (!rect || !rect.width) return
  const { x } = clientPoint(e)
  const h = clamp(((x - rect.left) / rect.width) * 360, 0, 360)
  hsv.value = { ...hsv.value, h }
  emitValue()
}

const updateAlpha = async (e: any) => {
  if (props.isDisabled) return
  const rect = await queryRect('.see-color-picker__bar--alpha')
  if (!rect || !rect.width) return
  const { x } = clientPoint(e)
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
  const { x, y } = clientPoint(e)
  pendingKind = kind
  pendingX = x
  pendingY = y
  if (moveRaf) return
  moveRaf = raf(() => {
    flushPendingMove()
  })
}

const onPanelStart = (e: any) => {
  dragging = 'panel'
  updatePanel(e)
}
const onPanelMove = (e: any) => {
  if (dragging === 'panel') scheduleMove('panel', e)
}
const onHueStart = (e: any) => {
  dragging = 'hue'
  updateHue(e)
}
const onHueMove = (e: any) => {
  if (dragging === 'hue') scheduleMove('hue', e)
}
const onAlphaStart = (e: any) => {
  dragging = 'alpha'
  updateAlpha(e)
}
const onAlphaMove = (e: any) => {
  if (dragging === 'alpha') scheduleMove('alpha', e)
}
const onTouchEnd = async () => {
  if (dragging) {
    cancelMoveRaf()
    await flushPendingMove()
    dragging = null
    emitValue(true)
  }
}

const bindMouse = (kind: 'panel' | 'hue' | 'alpha', move: (e: any) => void) => (e: any) => {
  if (props.isDisabled || typeof window === 'undefined') return
  dragging = kind
  move(e)
  const onMove = (ev: MouseEvent) => scheduleMove(kind, ev)
  const onUp = () => {
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('mouseup', onUp)
    onTouchEnd()
  }
  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', onUp)
}

const onPanelMouseDown = bindMouse('panel', updatePanel)
const onHueMouseDown = bindMouse('hue', updateHue)
const onAlphaMouseDown = bindMouse('alpha', updateAlpha)

const pickSwatch = (c: string) => {
  if (props.isDisabled) return
  hsv.value = hsvFromHex(c, hsv.value)
  emitValue(true)
}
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
