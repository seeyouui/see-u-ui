<template>
  <view
    class="see-signature"
    :class="{ 'see-signature--disabled': isDisabled }"
    :style="rootStyle"
    role="img"
    :aria-label="ariaLabelText"
    :aria-disabled="isDisabled ? 'true' : 'false'"
  >
    <text v-if="placeholder && isEmptyBoard" class="see-signature__placeholder">{{ placeholder }}</text>
    <canvas
      :id="canvasId"
      class="see-signature__canvas"
      :canvas-id="canvasId"
      :disable-scroll="true"
      @touchstart="onStart"
      @touchmove.stop.prevent="onMove"
      @touchend="onEnd"
      @touchcancel="onEnd"
      @mousedown="onStart"
      @mousemove="onMouseMove"
      @mouseup="onEnd"
    />
  </view>
</template>

<script lang="ts" setup>
import { computed, getCurrentInstance, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import type { SeeSignatureProps, SeeSignatureEmits, SeeSignatureExpose } from './type'

defineOptions({ name: 'SeeSignature' })

const props = withDefaults(defineProps<SeeSignatureProps>(), {
  width: '100%',
  height: '400rpx',
  penColor: '',
  penWidth: 3,
  backgroundColor: 'var(--see-bg-color, #ffffff)',
  isDisabled: false,
  exportType: 'png',
  placeholder: ''
})

const emit = defineEmits<SeeSignatureEmits>()
const instance = getCurrentInstance()
const canvasId = 'see-signature-' + Math.random().toString(36).slice(2, 9)
const hasContent = ref(false)
const isEmptyBoard = computed(() => !hasContent.value)
const ariaLabelText = computed(() => props.placeholder || '签名板')
const rootStyle = computed(() => ({
  width: props.width,
  height: props.height,
  background: props.backgroundColor
}))
const resolvedPenColor = computed(() => props.penColor || 'var(--see-text-color, #323233)')

let drawing = false
let lastX = 0
let lastY = 0
let h5Canvas: HTMLCanvasElement | null = null
let h5Ctx: CanvasRenderingContext2D | null = null

let mpCtx: any = null
let disposed = false
let listeningWindowMouseUp = false

/**
 * 画布 API 不支持 CSS 变量：H5 解析为计算后的颜色，小程序端退回 var() 中的兜底色
 */
const resolveCanvasColor = (color: string): string => {
  const value = (color || '').trim()
  if (!value.includes('var(')) return value
  const matched = value.match(/var\(\s*--[\w-]+\s*(?:,\s*([^)]+))?\)/)
  const fallback = matched?.[1]?.trim() || ''
  // #ifdef H5
  if (typeof document !== 'undefined' && typeof getComputedStyle === 'function') {
    const host = (h5Canvas?.parentElement as HTMLElement | null) || document.documentElement
    const probe = document.createElement('span')
    probe.style.color = value
    if (probe.style.color) {
      probe.style.display = 'none'
      host.appendChild(probe)
      const resolved = getComputedStyle(probe).color
      host.removeChild(probe)
      if (resolved) return resolved
    }
  }
  // #endif
  return fallback || value
}

const isTouchEvent = (e: any) => typeof e?.type === 'string' && e.type.startsWith('touch')

const hasPoint = (e: any) => {
  if (e?.touches && e.touches.length) return true
  if (e?.changedTouches && e.changedTouches.length) return true
  // 触摸事件没有触点时不能退回 (0, 0)，否则笔迹会跳到左上角
  if (isTouchEvent(e)) return false
  return typeof e?.clientX === 'number' || typeof e?.clientY === 'number'
}

const markContent = () => {
  if (!hasContent.value) {
    hasContent.value = true
    emit('onChange', true)
  }
}

const getPoint = (e: any) => {
  if (h5Canvas) {
    const rect = h5Canvas.getBoundingClientRect()
    const t = e.touches?.[0] || (isTouchEvent(e) ? e.changedTouches?.[0] : undefined)
    if (t) {
      // 部分平台的触点只提供 pageX/pageY 或 x/y
      const cx = t.clientX ?? t.pageX ?? t.x ?? 0
      const cy = t.clientY ?? t.pageY ?? t.y ?? 0
      return { x: cx - rect.left, y: cy - rect.top }
    }
    return { x: (e.clientX || 0) - rect.left, y: (e.clientY || 0) - rect.top }
  }
  const touch = e.touches?.[0] || e.changedTouches?.[0]
  return { x: touch?.x ?? 0, y: touch?.y ?? 0 }
}

const onWindowMouseUp = () => {
  onEnd()
}

const onStart = (e: any) => {
  if (disposed || props.isDisabled || drawing) return
  if (!hasPoint(e)) return
  drawing = true
  const p = getPoint(e)
  lastX = p.x
  lastY = p.y
  emit('onStart')
  // #ifdef H5
  if (!isTouchEvent(e) && typeof window !== 'undefined' && !listeningWindowMouseUp) {
    // 鼠标在画布外松开时也要结束本次绘制
    window.addEventListener('mouseup', onWindowMouseUp)
    listeningWindowMouseUp = true
  }
  // #endif
  if (h5Ctx) {
    h5Ctx.beginPath()
    h5Ctx.moveTo(lastX, lastY)
  }
}

const onMove = (e: any) => {
  if (disposed || !drawing || props.isDisabled) return
  if (!hasPoint(e)) return
  const p = getPoint(e)
  if (h5Ctx) {
    h5Ctx.strokeStyle = resolveCanvasColor(resolvedPenColor.value)
    h5Ctx.lineWidth = props.penWidth
    h5Ctx.lineCap = 'round'
    h5Ctx.lineJoin = 'round'
    h5Ctx.lineTo(p.x, p.y)
    h5Ctx.stroke()
    h5Ctx.beginPath()
    h5Ctx.moveTo(p.x, p.y)
  } else if (mpCtx) {
    mpCtx.beginPath()
    mpCtx.setStrokeStyle(resolveCanvasColor(resolvedPenColor.value))
    mpCtx.setLineWidth(props.penWidth)
    mpCtx.setLineCap('round')
    mpCtx.setLineJoin('round')
    mpCtx.moveTo(lastX, lastY)
    mpCtx.lineTo(p.x, p.y)
    mpCtx.stroke()
    mpCtx.draw(true)
  }
  lastX = p.x
  lastY = p.y
  markContent()
}

const onEnd = () => {
  // #ifdef H5
  if (listeningWindowMouseUp && typeof window !== 'undefined') {
    window.removeEventListener('mouseup', onWindowMouseUp)
    listeningWindowMouseUp = false
  }
  // #endif
  if (!drawing) return
  drawing = false
  if (disposed) return
  emit('onEnd')
}

const fillBackground = () => {
  if (h5Ctx && h5Canvas) {
    h5Ctx.save()
    h5Ctx.fillStyle = resolveCanvasColor(props.backgroundColor)
    h5Ctx.fillRect(0, 0, h5Canvas.width, h5Canvas.height)
    h5Ctx.restore()
  } else if (mpCtx) {
    mpCtx.setFillStyle(resolveCanvasColor(props.backgroundColor))
    mpCtx.fillRect(0, 0, 9999, 9999)
    mpCtx.draw(false)
  }
}

const clear = () => {
  drawing = false
  if (h5Ctx && h5Canvas) {
    h5Ctx.clearRect(0, 0, h5Canvas.width, h5Canvas.height)
    fillBackground()
  } else if (mpCtx) {
    mpCtx.clearRect(0, 0, 9999, 9999)
    fillBackground()
  }
  hasContent.value = false
  emit('onClear')
  emit('onChange', false)
}

const isEmpty = () => !hasContent.value

const toTempFilePath = (): Promise<string> => {
  return new Promise((resolve) => {
    try {
      const uniApi = typeof uni !== 'undefined' ? uni : null
      const canvasToTemp = uniApi
        ? (uniApi as { canvasToTempFilePath?: (opts: Record<string, unknown>, inst?: unknown) => void }).canvasToTempFilePath
        : undefined
      if (!canvasToTemp) {
        resolve('')
        return
      }
      const fileType = props.exportType === 'jpg' ? 'jpg' : 'png'
      canvasToTemp(
        {
          canvasId,
          fileType,
          quality: 1,
          success: (res: { tempFilePath?: string }) => resolve(res.tempFilePath || ''),
          fail: () => resolve('')
        },
        instance?.proxy as never
      )
    } catch {
      resolve('')
    }
  })
}

const toDataURL = async (): Promise<string> => {
  if (h5Canvas) {
    const type = props.exportType === 'jpg' ? 'image/jpeg' : 'image/png'
    return h5Canvas.toDataURL(type)
  }
  return toTempFilePath()
}

const onMouseMove = (e: MouseEvent) => {
  if (drawing) onMove(e)
}

watch(
  () => props.isDisabled,
  (disabled) => {
    if (disabled) onEnd()
  }
)

onMounted(async () => {
  await nextTick()
  if (disposed) return
  // #ifdef H5
  // uni-app 的 canvas 在 H5 渲染为包装元素，真正的 <canvas> 在其内部
  const host = typeof document !== 'undefined' ? document.getElementById(canvasId) : null
  const el = host ? (host.tagName === 'CANVAS' ? (host as HTMLCanvasElement) : host.querySelector('canvas')) : null
  if (el) {
    h5Canvas = el
    const dpr = window.devicePixelRatio || 1
    const rect = host!.getBoundingClientRect()
    el.width = Math.max(1, Math.floor(rect.width * dpr))
    el.height = Math.max(1, Math.floor(rect.height * dpr))
    h5Ctx = el.getContext('2d')
    if (h5Ctx) {
      h5Ctx.scale(dpr, dpr)
      fillBackground()
    }
  }
  // #endif
  // #ifndef H5
  try {
    mpCtx = uni.createCanvasContext(canvasId, instance?.proxy as never)
    fillBackground()
  } catch {
    mpCtx = null
  }
  // #endif
})

onUnmounted(() => {
  disposed = true
  drawing = false
  // #ifdef H5
  if (listeningWindowMouseUp && typeof window !== 'undefined') {
    window.removeEventListener('mouseup', onWindowMouseUp)
    listeningWindowMouseUp = false
  }
  // #endif
  h5Canvas = null
  h5Ctx = null
  mpCtx = null
})

defineExpose<SeeSignatureExpose>({ clear, isEmpty, toDataURL, toTempFilePath })
</script>
<style lang="scss" scoped>
.see-signature {
  position: relative;
  box-sizing: border-box;
  overflow: hidden;
  border: 1px dashed var(--see-border-color, #ebedf0);
  border-radius: 12rpx;
}
.see-signature--disabled {
  opacity: 0.55;
  pointer-events: none;
}
.see-signature__canvas {
  display: block;
  width: 100%;
  height: 100%;
}
.see-signature__placeholder {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  text-align: center;
  color: var(--see-tips-color, #969799);
  font-size: 28rpx;
  pointer-events: none;
  z-index: 1;
}
</style>
