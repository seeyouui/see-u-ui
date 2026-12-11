<template>
  <view class="see-signature" :class="{ 'see-signature--disabled': isDisabled }" :style="rootStyle" role="img" :aria-label="ariaLabelText">
    <text v-if="placeholder && isEmptyBoard" class="see-signature__placeholder">{{ placeholder }}</text>
    <canvas :id="canvasId" class="see-signature__canvas" :canvas-id="canvasId" :disable-scroll="true" />
  </view>
</template>

<script lang="ts" setup>
import { computed, getCurrentInstance, nextTick, onMounted, onUnmounted, ref } from 'vue'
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

const markContent = () => {
  if (!hasContent.value) {
    hasContent.value = true
    emit('onChange', true)
  }
}

const getPoint = (e: any) => {
  if (typeof document !== 'undefined' && h5Canvas) {
    const rect = h5Canvas.getBoundingClientRect()
    if (e.touches && e.touches.length) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top }
    }
    return { x: (e.clientX || 0) - rect.left, y: (e.clientY || 0) - rect.top }
  }
  const touch = e.touches?.[0] || e.changedTouches?.[0]
  return { x: touch?.x ?? 0, y: touch?.y ?? 0 }
}

const onStart = (e: any) => {
  if (props.isDisabled) return
  drawing = true
  const p = getPoint(e)
  lastX = p.x
  lastY = p.y
  emit('onStart')
  if (h5Ctx) {
    h5Ctx.beginPath()
    h5Ctx.moveTo(lastX, lastY)
  }
}

const onMove = (e: any) => {
  if (!drawing || props.isDisabled) return
  const p = getPoint(e)
  if (h5Ctx) {
    h5Ctx.strokeStyle = resolvedPenColor.value
    h5Ctx.lineWidth = props.penWidth
    h5Ctx.lineCap = 'round'
    h5Ctx.lineJoin = 'round'
    h5Ctx.lineTo(p.x, p.y)
    h5Ctx.stroke()
    h5Ctx.beginPath()
    h5Ctx.moveTo(p.x, p.y)
  } else if (mpCtx) {
    mpCtx.beginPath()
    mpCtx.setStrokeStyle(resolvedPenColor.value)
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
  if (!drawing) return
  drawing = false
  emit('onEnd')
}

const fillBackground = () => {
  if (h5Ctx && h5Canvas) {
    h5Ctx.save()
    h5Ctx.fillStyle = props.backgroundColor
    h5Ctx.fillRect(0, 0, h5Canvas.width, h5Canvas.height)
    h5Ctx.restore()
  } else if (mpCtx) {
    mpCtx.setFillStyle(props.backgroundColor)
    mpCtx.fillRect(0, 0, 9999, 9999)
    mpCtx.draw(false)
  }
}

const clear = () => {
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

onMounted(async () => {
  await nextTick()
  if (typeof document !== 'undefined') {
    const el = document.getElementById(canvasId) as HTMLCanvasElement | null
    if (el) {
      h5Canvas = el
      const dpr = window.devicePixelRatio || 1
      const rect = el.getBoundingClientRect()
      el.width = Math.max(1, Math.floor(rect.width * dpr))
      el.height = Math.max(1, Math.floor(rect.height * dpr))
      h5Ctx = el.getContext('2d')
      if (h5Ctx) {
        h5Ctx.scale(dpr, dpr)
        fillBackground()
      }
      el.addEventListener('mousedown', onStart as any)
      el.addEventListener('mousemove', onMouseMove as any)
      el.addEventListener('mouseup', onEnd as any)
      el.addEventListener('mouseleave', onEnd as any)
    }
  } else {
    try {
      mpCtx = uni.createCanvasContext(canvasId, instance?.proxy as never)
      fillBackground()
    } catch {
      mpCtx = null
    }
  }
})

onUnmounted(() => {
  if (h5Canvas) {
    h5Canvas.removeEventListener('mousedown', onStart as any)
    h5Canvas.removeEventListener('mousemove', onMouseMove as any)
    h5Canvas.removeEventListener('mouseup', onEnd as any)
    h5Canvas.removeEventListener('mouseleave', onEnd as any)
  }
  h5Canvas = null
  h5Ctx = null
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
