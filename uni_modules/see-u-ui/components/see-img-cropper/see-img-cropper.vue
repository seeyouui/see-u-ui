<template>
  <!-- #ifdef H5 -->
  <Teleport to="body">
    <view
      v-if="visible"
      class="see-img-cropper"
      :class="{ 'see-img-cropper--show': isShow }"
      :style="rootStyle"
      role="dialog"
      aria-modal="true"
      :aria-label="ariaLabel"
      @touchmove.stop.prevent
    >
      <view class="see-img-cropper__header">
        <text class="see-img-cropper__title">{{ title }}</text>
      </view>

      <view class="see-img-cropper__stage" @tap.stop>
        <view
          class="see-img-cropper__canvas-wrap"
          :style="stageStyle"
          @touchstart="onTouchStart"
          @touchmove.stop.prevent="onTouchMove"
          @touchend="onTouchEnd"
          @touchcancel="onTouchEnd"
        >
          <image v-if="src" class="see-img-cropper__image" :src="src" :style="imageStyle" mode="scaleToFill" @load="onImageLoad" />
          <view class="see-img-cropper__mask" :style="maskStyle" />
          <view class="see-img-cropper__frame" :style="frameStyle">
            <view class="see-img-cropper__grid see-img-cropper__grid--h1" />
            <view class="see-img-cropper__grid see-img-cropper__grid--h2" />
            <view class="see-img-cropper__grid see-img-cropper__grid--v1" />
            <view class="see-img-cropper__grid see-img-cropper__grid--v2" />
          </view>
        </view>
      </view>

      <view class="see-img-cropper__toolbar" @tap.stop>
        <text class="see-img-cropper__btn see-img-cropper__btn--cancel" role="button" :aria-label="cancelText" @tap="handleCancel">
          {{ cancelText }}
        </text>
        <text v-if="isShowRotate" class="see-img-cropper__btn see-img-cropper__btn--rotate" role="button" aria-label="旋转" @tap="handleRotate">
          ↻
        </text>
        <text
          class="see-img-cropper__btn see-img-cropper__btn--confirm"
          role="button"
          :aria-label="confirmText"
          :class="{ 'is-disabled': exporting || !imageReady }"
          @tap="handleConfirm"
        >
          {{ confirmText }}
        </text>
      </view>

      <canvas
        :id="canvasId"
        class="see-img-cropper__export"
        :canvas-id="canvasId"
        :style="exportCanvasStyle"
        :width="exportCanvasW"
        :height="exportCanvasH"
      />
    </view>
  </Teleport>
  <!-- #endif -->

  <!-- #ifndef H5 -->
  <view
    v-if="visible"
    class="see-img-cropper"
    :class="{ 'see-img-cropper--show': isShow }"
    :style="rootStyle"
    role="dialog"
    aria-modal="true"
    :aria-label="ariaLabel"
    @touchmove.stop.prevent
  >
    <view class="see-img-cropper__header">
      <text class="see-img-cropper__title">{{ title }}</text>
    </view>

    <view class="see-img-cropper__stage" @tap.stop>
      <view
        class="see-img-cropper__canvas-wrap"
        :style="stageStyle"
        @touchstart="onTouchStart"
        @touchmove.stop.prevent="onTouchMove"
        @touchend="onTouchEnd"
        @touchcancel="onTouchEnd"
      >
        <image v-if="src" class="see-img-cropper__image" :src="src" :style="imageStyle" mode="scaleToFill" @load="onImageLoad" />
        <view class="see-img-cropper__mask" :style="maskStyle" />
        <view class="see-img-cropper__frame" :style="frameStyle">
          <view class="see-img-cropper__grid see-img-cropper__grid--h1" />
          <view class="see-img-cropper__grid see-img-cropper__grid--h2" />
          <view class="see-img-cropper__grid see-img-cropper__grid--v1" />
          <view class="see-img-cropper__grid see-img-cropper__grid--v2" />
        </view>
      </view>
    </view>

    <view class="see-img-cropper__toolbar" @tap.stop>
      <text class="see-img-cropper__btn see-img-cropper__btn--cancel" role="button" :aria-label="cancelText" @tap="handleCancel">
        {{ cancelText }}
      </text>
      <text v-if="isShowRotate" class="see-img-cropper__btn see-img-cropper__btn--rotate" role="button" aria-label="旋转" @tap="handleRotate">↻</text>
      <text
        class="see-img-cropper__btn see-img-cropper__btn--confirm"
        role="button"
        :aria-label="confirmText"
        :class="{ 'is-disabled': exporting || !imageReady }"
        @tap="handleConfirm"
      >
        {{ confirmText }}
      </text>
    </view>

    <canvas
      :id="canvasId"
      class="see-img-cropper__export"
      :canvas-id="canvasId"
      :style="exportCanvasStyle"
      :width="exportCanvasW"
      :height="exportCanvasH"
    />
  </view>
  <!-- #endif -->
</template>

<script lang="ts" setup>
/**
 * SeeImgCropper 图片裁剪
 * @description 固定裁剪框内拖动/捏合缩放图片，支持旋转与导出，适合头像、封面等上传前二次裁切
 * @tutorial https://www.seeuui.cn/components/img-cropper/
 */
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { raf, cancelRaf, type RafHandle } from '../../utils/shared/raf'
import { useLockScroll } from '../../utils/hooks/useLockScroll'
import type { SeeImgCropperProps, SeeImgCropperEmits, SeeImgCropperExpose, ImgCropperResult } from './type'

defineOptions({ name: 'SeeImgCropper' })

const props = withDefaults(defineProps<SeeImgCropperProps>(), {
  show: false,
  src: '',
  aspectRatio: 1,
  cropWidth: '560rpx',
  maxZoom: 3,
  isShowRotate: true,
  exportType: 'png',
  quality: 0.92,
  outputWidth: 0,
  cancelText: '取消',
  confirmText: '完成',
  title: '裁剪',
  overlayBackground: 'rgba(0, 0, 0, 0.9)',
  zIndex: 2100,
  duration: 280,
  isLockScroll: true,
  ariaLabel: '图片裁剪'
})

const emit = defineEmits<SeeImgCropperEmits>()
const instance = getCurrentInstance()
const canvasId = 'see-img-cropper-' + Math.random().toString(36).slice(2, 9)

const visible = ref(false)
const isShow = ref(false)
let closeTimer: ReturnType<typeof setTimeout> | null = null
let enterTimer: ReturnType<typeof setTimeout> | null = null
let isUnmounted = false

const naturalW = ref(0)
const naturalH = ref(0)
/** getImageInfo 本地路径（MP drawImage 优先使用） */
const imagePath = ref('')
const imageReady = ref(false)
const exporting = ref(false)
/** 导出画布缓冲尺寸（MP 必须用属性，不能只靠 CSS） */
const exportCanvasW = ref(300)
const exportCanvasH = ref(300)

const zoom = ref(1)
const translateX = ref(0)
const translateY = ref(0)
const rotate = ref(0)

const stageW = ref(300)
const stageH = ref(400)
const cropBoxW = ref(280)
const cropBoxH = ref(280)

let pinchStartDistance = 0
let pinchStartZoom = 1
let panStartX = 0
let panStartY = 0
let panOriginX = 0
let panOriginY = 0
let isPinching = false
let moving = false

const lockFlag = computed(() => props.isLockScroll && props.show) as Ref<boolean>
useLockScroll(lockFlag)

const ratio = computed(() => {
  const r = Number(props.aspectRatio)
  return r > 0 ? r : 1
})

const rootStyle = computed(() => ({
  zIndex: props.zIndex,
  backgroundColor: props.overlayBackground,
  transition: `opacity ${props.duration}ms ease`
}))

const stageStyle = computed(() => ({
  width: '100%',
  height: '100%'
}))

const frameStyle = computed(() => ({
  width: `${cropBoxW.value}px`,
  height: `${cropBoxH.value}px`
}))

const maskStyle = computed(() => {
  const w = cropBoxW.value
  const h = cropBoxH.value
  return {
    boxShadow: `0 0 0 9999px rgba(0, 0, 0, 0.55)`,
    width: `${w}px`,
    height: `${h}px`
  }
})

const isRotatedOdd = computed(() => rotate.value % 180 !== 0)

const baseScale = computed(() => {
  if (!naturalW.value || !naturalH.value || !cropBoxW.value || !cropBoxH.value) return 1
  const nw = isRotatedOdd.value ? naturalH.value : naturalW.value
  const nh = isRotatedOdd.value ? naturalW.value : naturalH.value
  return Math.max(cropBoxW.value / nw, cropBoxH.value / nh)
})

const displayScale = computed(() => baseScale.value * zoom.value)

const displayW = computed(() => naturalW.value * displayScale.value)
const displayH = computed(() => naturalH.value * displayScale.value)

const imageStyle = computed(() => ({
  width: `${displayW.value}px`,
  height: `${displayH.value}px`,
  transform: `translate(-50%, -50%) translate(${translateX.value}px, ${translateY.value}px) rotate(${rotate.value}deg)`,
  transformOrigin: 'center center'
}))

const syncExportCanvasSize = (outW: number, outH: number) => {
  exportCanvasW.value = Math.max(1, Math.round(outW))
  exportCanvasH.value = Math.max(1, Math.round(outH))
}

const exportCanvasStyle = computed(() => ({
  width: `${exportCanvasW.value}px`,
  height: `${exportCanvasH.value}px`
}))

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max)

const clampPan = () => {
  const s = displayScale.value
  if (!s) return
  const nw = isRotatedOdd.value ? naturalH.value : naturalW.value
  const nh = isRotatedOdd.value ? naturalW.value : naturalH.value
  const dw = nw * s
  const dh = nh * s
  const maxX = Math.max(0, (dw - cropBoxW.value) / 2)
  const maxY = Math.max(0, (dh - cropBoxH.value) / 2)
  translateX.value = clamp(translateX.value, -maxX, maxX)
  translateY.value = clamp(translateY.value, -maxY, maxY)
}

const resetTransform = () => {
  zoom.value = 1
  translateX.value = 0
  translateY.value = 0
  rotate.value = 0
}

const measureStage = () => {
  return new Promise<void>((resolve) => {
    try {
      const query = uni.createSelectorQuery().in(instance?.proxy as never)
      query
        .select('.see-img-cropper__stage')
        .boundingClientRect((rect: any) => {
          if (rect && rect.width && rect.height) {
            stageW.value = rect.width
            stageH.value = rect.height
            // crop width: prefer ~78% of min side, respect aspect
            const maxSide = Math.min(rect.width, rect.height) * 0.78
            let cw = maxSide
            let ch = cw / ratio.value
            if (ch > maxSide) {
              ch = maxSide
              cw = ch * ratio.value
            }
            cropBoxW.value = Math.round(cw)
            cropBoxH.value = Math.round(ch)
          }
          resolve()
        })
        .exec()
    } catch {
      resolve()
    }
  })
}

const loadImageInfo = () => {
  imageReady.value = false
  imagePath.value = ''
  if (!props.src) return
  try {
    uni.getImageInfo({
      src: props.src,
      success: (res) => {
        naturalW.value = res.width || 0
        naturalH.value = res.height || 0
        // 小程序 drawImage 需要本地路径；H5 可回退到原 src
        imagePath.value = (res as { path?: string }).path || props.src
        imageReady.value = naturalW.value > 0 && naturalH.value > 0
        resetTransform()
        nextTick(() => clampPan())
      },
      fail: () => {
        // H5 fallback via Image
        if (typeof Image !== 'undefined') {
          const img = new Image()
          img.crossOrigin = 'anonymous'
          img.onload = () => {
            naturalW.value = img.naturalWidth
            naturalH.value = img.naturalHeight
            imagePath.value = props.src
            imageReady.value = true
            resetTransform()
            nextTick(() => clampPan())
          }
          img.onerror = () => {
            emit('onError', '图片加载失败')
          }
          img.src = props.src
        } else {
          emit('onError', '图片加载失败')
        }
      }
    })
  } catch {
    emit('onError', '图片加载失败')
  }
}

const onImageLoad = () => {
  // getImageInfo is primary; this is a backup mark
  if (!imageReady.value && naturalW.value > 0) {
    imageReady.value = true
  }
}

const clearCloseTimer = () => {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = null
  }
}

const clearEnterTimer = () => {
  if (enterTimer) {
    clearTimeout(enterTimer)
    enterTimer = null
  }
}

const open = async () => {
  if (isUnmounted) return
  clearCloseTimer()
  clearEnterTimer()
  visible.value = true
  await nextTick()
  // show 可能在 await 期间被关掉；勿再调度入场定时器
  if (isUnmounted || !props.show) return
  await measureStage()
  if (isUnmounted || !props.show) return
  loadImageInfo()
  enterTimer = setTimeout(() => {
    enterTimer = null
    if (isUnmounted || !props.show) return
    isShow.value = true
    emit('onOpen')
  }, 16)
}

const close = (emitClose = true) => {
  clearEnterTimer()
  isShow.value = false
  clearCloseTimer()
  closeTimer = setTimeout(() => {
    closeTimer = null
    if (isUnmounted) return
    visible.value = false
    if (emitClose) emit('onClose')
  }, props.duration)
}

watch(
  () => props.show,
  (val) => {
    if (val) open()
    else if (visible.value) close(true)
  },
  { immediate: true }
)

watch(
  () => props.src,
  () => {
    if (props.show) {
      resetTransform()
      loadImageInfo()
    }
  }
)

watch(ratio, async () => {
  if (visible.value) {
    await measureStage()
    clampPan()
  }
})

const touchDistance = (touches: any[]) => {
  const a = touches[0]
  const b = touches[1]
  const ax = a.clientX ?? a.x ?? 0
  const ay = a.clientY ?? a.y ?? 0
  const bx = b.clientX ?? b.x ?? 0
  const by = b.clientY ?? b.y ?? 0
  return Math.hypot(bx - ax, by - ay)
}

const touchPoint = (t: any) => ({
  x: t.clientX ?? t.x ?? 0,
  y: t.clientY ?? t.y ?? 0
})

/** Coalesce cropper pinch/pan writes to one frame. */
let moveRaf: RafHandle = 0
let pendingKind: 'pinch' | 'pan' | null = null
let pendingZoom = 1
let pendingX = 0
let pendingY = 0

const cancelMoveRaf = () => {
  if (moveRaf) {
    cancelRaf(moveRaf)
    moveRaf = 0
  }
}

const flushPendingMove = () => {
  moveRaf = 0
  const kind = pendingKind
  pendingKind = null
  if (kind === 'pinch') {
    zoom.value = pendingZoom
    clampPan()
  } else if (kind === 'pan') {
    translateX.value = pendingX
    translateY.value = pendingY
    clampPan()
  }
}

const scheduleMoveFlush = () => {
  if (moveRaf) return
  moveRaf = raf(() => {
    flushPendingMove()
  })
}

const onTouchStart = (e: any) => {
  const touches = e.touches || []
  if (touches.length >= 2) {
    isPinching = true
    moving = false
    pinchStartDistance = touchDistance(touches)
    pinchStartZoom = zoom.value
    return
  }
  if (touches.length === 1) {
    isPinching = false
    moving = true
    const p = touchPoint(touches[0])
    panStartX = p.x
    panStartY = p.y
    panOriginX = translateX.value
    panOriginY = translateY.value
  }
}

const onTouchMove = (e: any) => {
  const touches = e.touches || []
  if (touches.length >= 2) {
    isPinching = true
    const dist = touchDistance(touches)
    if (pinchStartDistance > 0) {
      const next = pinchStartZoom * (dist / pinchStartDistance)
      const max = props.maxZoom > 1 ? props.maxZoom : 3
      pendingKind = 'pinch'
      pendingZoom = clamp(next, 1, max)
      scheduleMoveFlush()
    }
    return
  }
  if (moving && touches.length === 1 && !isPinching) {
    const p = touchPoint(touches[0])
    pendingKind = 'pan'
    pendingX = panOriginX + (p.x - panStartX)
    pendingY = panOriginY + (p.y - panStartY)
    scheduleMoveFlush()
  }
}

const onTouchEnd = (e: any) => {
  cancelMoveRaf()
  flushPendingMove()
  const touches = e.touches || []
  if (touches.length < 2) {
    isPinching = false
    pinchStartDistance = 0
  }
  if (touches.length === 0) {
    moving = false
  } else if (touches.length === 1) {
    moving = true
    const p = touchPoint(touches[0])
    panStartX = p.x
    panStartY = p.y
    panOriginX = translateX.value
    panOriginY = translateY.value
  }
}

const handleRotate = () => {
  rotate.value = (rotate.value + 90) % 360
  // keep cover after rotate
  zoom.value = 1
  translateX.value = 0
  translateY.value = 0
  nextTick(() => clampPan())
}

const handleCancel = () => {
  emit('update:show', false)
  emit('onCancel')
  close(true)
}

const computeCropInNatural = () => {
  const s = displayScale.value
  const nw = naturalW.value
  const nh = naturalH.value
  // Without rotation: image center at stage center + translate
  // Crop box centered in stage
  // Image top-left relative to crop top-left:
  const dw = nw * s
  const dh = nh * s
  // When rotated 90/270, visual axes swap — we bake rotation into canvas draw instead
  // and compute crop as if rotation applied via canvas.
  const imgLeftInCrop = cropBoxW.value / 2 - dw / 2 + translateX.value
  const imgTopInCrop = cropBoxH.value / 2 - dh / 2 + translateY.value
  // Crop rect in image display coords (unrotated space)
  const sx = -imgLeftInCrop / s
  const sy = -imgTopInCrop / s
  const sw = cropBoxW.value / s
  const sh = cropBoxH.value / s
  return { sx, sy, sw, sh, nw, nh }
}

const loadHtmlImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('image load failed'))
    img.src = src
  })

const exportViaH5 = async (): Promise<ImgCropperResult | null> => {
  if (typeof document === 'undefined') return null
  const { sx, sy, sw, sh, nw, nh } = computeCropInNatural()
  const outW = Math.max(1, props.outputWidth || Math.round(sw))
  const outH = Math.max(1, Math.round(outW / ratio.value))
  syncExportCanvasSize(outW, outH)
  const canvas = document.createElement('canvas')
  canvas.width = outW
  canvas.height = outH
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  let img: HTMLImageElement
  try {
    img = await loadHtmlImage(props.src)
  } catch {
    emit('onError', '导出失败：无法加载图片')
    return null
  }
  const rot = ((rotate.value % 360) + 360) % 360
  ctx.save()
  if (rot === 0) {
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH)
  } else {
    // Draw full image rotated into an offscreen, then crop
    const rad = (rot * Math.PI) / 180
    const bboxW = rot % 180 === 0 ? nw : nh
    const bboxH = rot % 180 === 0 ? nh : nw
    const off = document.createElement('canvas')
    off.width = bboxW
    off.height = bboxH
    const octx = off.getContext('2d')
    if (!octx) return null
    octx.translate(bboxW / 2, bboxH / 2)
    octx.rotate(rad)
    octx.drawImage(img, -nw / 2, -nh / 2)
    // Recompute crop in rotated bbox space:
    // Our translate/zoom were applied in rotated visual space already
    // (CSS rotate on the image). baseScale used swapped dims when odd.
    // So sx/sy/sw/sh from computeCropInNatural already assume swapped display size
    // via isRotatedOdd in baseScale/clamp — but sx uses naturalW unswapped displayW.
    // Fix: recompute using swapped natural for odd rotations.
    const s = displayScale.value
    const dispW = (rot % 180 === 0 ? nw : nh) * s
    const dispH = (rot % 180 === 0 ? nh : nw) * s
    const imgLeft = cropBoxW.value / 2 - dispW / 2 + translateX.value
    const imgTop = cropBoxH.value / 2 - dispH / 2 + translateY.value
    const rsx = clamp(-imgLeft / s, 0, bboxW)
    const rsy = clamp(-imgTop / s, 0, bboxH)
    const rsw = Math.min(cropBoxW.value / s, bboxW - rsx)
    const rsh = Math.min(cropBoxH.value / s, bboxH - rsy)
    ctx.drawImage(off, rsx, rsy, rsw, rsh, 0, 0, outW, outH)
  }
  ctx.restore()
  const type = props.exportType === 'jpg' ? 'image/jpeg' : 'image/png'
  const dataURL = canvas.toDataURL(type, props.quality)
  return { dataURL, tempFilePath: '', width: outW, height: outH }
}

const exportViaUni = async (): Promise<ImgCropperResult | null> => {
  try {
    const outW = Math.max(1, props.outputWidth || Math.round(cropBoxW.value))
    const outH = Math.max(1, Math.round(outW / ratio.value))
    syncExportCanvasSize(outW, outH)
    // 等画布属性宽高生效；MP 离屏/未设缓冲尺寸会导致空白或失败
    await nextTick()
    await new Promise<void>((r) => setTimeout(r, 32))

    const rot = ((rotate.value % 360) + 360) % 360
    const ctx = uni.createCanvasContext(canvasId, instance?.proxy as never)
    const nw = naturalW.value
    const nh = naturalH.value
    const s = displayScale.value
    if (!nw || !nh || !s) {
      emit('onError', '导出失败：图片未就绪')
      return null
    }
    const bboxW = rot % 180 === 0 ? nw : nh
    const bboxH = rot % 180 === 0 ? nh : nw
    const dispW = bboxW * s
    const dispH = bboxH * s
    const imgLeft = cropBoxW.value / 2 - dispW / 2 + translateX.value
    const imgTop = cropBoxH.value / 2 - dispH / 2 + translateY.value
    let rsx = Math.max(0, -imgLeft / s)
    let rsy = Math.max(0, -imgTop / s)
    let rsw = Math.min(cropBoxW.value / s, bboxW - rsx)
    let rsh = Math.min(cropBoxH.value / s, bboxH - rsy)
    // 边界：裁剪区与图片无交集时收束到最小有效矩形
    if (rsw <= 0 || rsh <= 0 || !Number.isFinite(rsw) || !Number.isFinite(rsh)) {
      rsx = 0
      rsy = 0
      rsw = Math.min(cropBoxW.value / s, bboxW)
      rsh = Math.min(cropBoxH.value / s, bboxH)
    }
    if (rsw <= 0 || rsh <= 0) {
      emit('onError', '导出失败：裁剪区域无效')
      return null
    }

    const drawSrc = imagePath.value || props.src
    if (!drawSrc) {
      emit('onError', '导出失败：无可用图片路径')
      return null
    }

    const toTemp = (): Promise<ImgCropperResult | null> =>
      new Promise((resolve) => {
        ctx.draw(false, () => {
          // 部分 MP 需在 draw 完成后再稍等一帧再导出
          setTimeout(() => {
            const fileType = props.exportType === 'jpg' ? 'jpg' : 'png'
            uni.canvasToTempFilePath(
              {
                canvasId,
                x: 0,
                y: 0,
                width: outW,
                height: outH,
                destWidth: outW,
                destHeight: outH,
                fileType,
                quality: props.quality,
                success: (res: { tempFilePath?: string }) => {
                  resolve({
                    dataURL: '',
                    tempFilePath: res.tempFilePath || '',
                    width: outW,
                    height: outH
                  })
                },
                fail: () => {
                  emit('onError', '导出失败')
                  resolve(null)
                }
              },
              instance?.proxy as never
            )
          }, 48)
        })
      })

    if (rot === 0) {
      ctx.drawImage(drawSrc, rsx, rsy, rsw, rsh, 0, 0, outW, outH)
      return await toTemp()
    }

    // 旋转：将原图绕输出画布中心旋转，使裁剪中心对齐画布中心
    ctx.save()
    ctx.translate(outW / 2, outH / 2)
    ctx.rotate((rot * Math.PI) / 180)
    const scaleX = outW / rsw
    const scaleY = outH / rsh
    const cropCenterX = rsx + rsw / 2
    const cropCenterY = rsy + rsh / 2
    let srcCx = cropCenterX
    let srcCy = cropCenterY
    if (rot === 90) {
      srcCx = cropCenterY
      srcCy = nh - cropCenterX
    } else if (rot === 180) {
      srcCx = nw - cropCenterX
      srcCy = nh - cropCenterY
    } else if (rot === 270) {
      srcCx = nw - cropCenterY
      srcCy = cropCenterX
    }
    const drawW = nw * scaleX
    const drawH = nh * scaleY
    const offX = (nw / 2 - srcCx) * scaleX
    const offY = (nh / 2 - srcCy) * scaleY
    ctx.drawImage(drawSrc, -drawW / 2 + offX, -drawH / 2 + offY, drawW, drawH)
    ctx.restore()
    return await toTemp()
  } catch {
    emit('onError', '导出失败')
    return null
  }
}

const crop = async (): Promise<ImgCropperResult | null> => {
  if (!imageReady.value || !props.src || exporting.value) return null
  exporting.value = true
  try {
    if (typeof document !== 'undefined') {
      return await exportViaH5()
    }
    return await exportViaUni()
  } finally {
    exporting.value = false
  }
}

const handleConfirm = async () => {
  if (exporting.value || !imageReady.value) return
  const result = await crop()
  if (!result) return
  emit('onConfirm', result)
  emit('update:show', false)
  close(true)
}

onBeforeUnmount(() => {
  isUnmounted = true
  clearCloseTimer()
  clearEnterTimer()
  cancelMoveRaf()
})

defineExpose<SeeImgCropperExpose>({ crop })
</script>

<style lang="scss" scoped>
.see-img-cropper {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  opacity: 0;
  pointer-events: none;
}
.see-img-cropper--show {
  opacity: 1;
  pointer-events: auto;
}
.see-img-cropper__header {
  flex-shrink: 0;
  padding: 24rpx 32rpx;
  padding-top: calc(24rpx + env(safe-area-inset-top));
  text-align: center;
}
.see-img-cropper__title {
  color: #fff;
  font-size: 32rpx;
  font-weight: 500;
}
.see-img-cropper__stage {
  flex: 1;
  position: relative;
  min-height: 0;
  overflow: hidden;
}
.see-img-cropper__canvas-wrap {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.see-img-cropper__image {
  position: absolute;
  left: 50%;
  top: 50%;
  will-change: transform;
}
.see-img-cropper__mask {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  border-radius: 2rpx;
}
.see-img-cropper__frame {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  border: 2rpx solid rgba(255, 255, 255, 0.95);
  box-sizing: border-box;
  pointer-events: none;
}
.see-img-cropper__grid {
  position: absolute;
  background: rgba(255, 255, 255, 0.35);
  pointer-events: none;
}
.see-img-cropper__grid--h1,
.see-img-cropper__grid--h2 {
  left: 0;
  right: 0;
  height: 1px;
}
.see-img-cropper__grid--h1 {
  top: 33.33%;
}
.see-img-cropper__grid--h2 {
  top: 66.66%;
}
.see-img-cropper__grid--v1,
.see-img-cropper__grid--v2 {
  top: 0;
  bottom: 0;
  width: 1px;
}
.see-img-cropper__grid--v1 {
  left: 33.33%;
}
.see-img-cropper__grid--v2 {
  left: 66.66%;
}
.see-img-cropper__toolbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 48rpx;
  padding-bottom: calc(28rpx + env(safe-area-inset-bottom));
}
.see-img-cropper__btn {
  color: #fff;
  font-size: 30rpx;
  padding: 12rpx 20rpx;
}
.see-img-cropper__btn--confirm {
  color: var(--see-primary, #3c9cff);
  font-weight: 600;
}
.see-img-cropper__btn--confirm.is-disabled {
  opacity: 0.45;
}
.see-img-cropper__btn--rotate {
  font-size: 44rpx;
  line-height: 1;
  padding: 8rpx 24rpx;
}
.see-img-cropper__export {
  /* 必须在可视区域内：移出屏幕会导致小程序 canvasToTempFilePath 失败/空白 */
  position: fixed;
  left: 0;
  top: 0;
  z-index: -9999;
  opacity: 0;
  pointer-events: none;
}
</style>
