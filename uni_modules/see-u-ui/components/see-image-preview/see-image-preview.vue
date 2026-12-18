<template>
  <!-- #ifdef H5 -->
  <Teleport to="body">
    <view
      v-if="visible"
      class="see-image-preview"
      :class="{ 'see-image-preview--active': isShow }"
      :style="rootStyle"
      role="dialog"
      aria-modal="true"
      :aria-label="ariaLabel"
      @touchmove.stop.prevent
      @tap="handleOverlayTap"
    >
      <swiper
        class="see-image-preview__swiper"
        :current="current"
        :circular="isLoop"
        :duration="duration"
        :disable-touch="isSwipeDisabled"
        @change="handleSwiperChange"
        @tap.stop="handleImageAreaTap"
      >
        <swiper-item v-for="(src, index) in images" :key="src + '-' + index" class="see-image-preview__item">
          <view
            class="see-image-preview__zoom"
            :style="index === current ? zoomStyle : undefined"
            @touchstart="onTouchStart"
            @touchmove.stop.prevent="onTouchMove"
            @touchend="onTouchEnd"
            @touchcancel="onTouchEnd"
            @tap.stop="handleZoomTap"
          >
            <image class="see-image-preview__image" :src="src" :mode="mode" :lazy-load="false" />
          </view>
        </swiper-item>
      </swiper>

      <view v-if="isShowIndex && images.length" class="see-image-preview__index" @tap.stop>
        <text class="see-image-preview__index-text">{{ current + 1 }} / {{ images.length }}</text>
      </view>

      <view v-if="isShowCloseBtn" class="see-image-preview__close" role="button" :aria-label="'关闭'" @tap.stop="close">
        <text class="see-image-preview__close-icon">×</text>
      </view>

      <slot :index="current" :image="images[current]" :scale="scale" />
    </view>
  </Teleport>
  <!-- #endif -->

  <!-- #ifndef H5 -->
  <view
    v-if="visible"
    class="see-image-preview"
    :class="{ 'see-image-preview--active': isShow }"
    :style="rootStyle"
    role="dialog"
    aria-modal="true"
    :aria-label="ariaLabel"
    @touchmove.stop.prevent
    @tap="handleOverlayTap"
  >
    <swiper
      class="see-image-preview__swiper"
      :current="current"
      :circular="isLoop"
      :duration="duration"
      :disable-touch="isSwipeDisabled"
      @change="handleSwiperChange"
      @tap.stop="handleImageAreaTap"
    >
      <swiper-item v-for="(src, index) in images" :key="src + '-' + index" class="see-image-preview__item">
        <view
          class="see-image-preview__zoom"
          :style="index === current ? zoomStyle : undefined"
          @touchstart="onTouchStart"
          @touchmove.stop.prevent="onTouchMove"
          @touchend="onTouchEnd"
          @touchcancel="onTouchEnd"
          @tap.stop="handleZoomTap"
        >
          <image class="see-image-preview__image" :src="src" :mode="mode" :lazy-load="false" />
        </view>
      </swiper-item>
    </swiper>

    <view v-if="isShowIndex && images.length" class="see-image-preview__index" @tap.stop>
      <text class="see-image-preview__index-text">{{ current + 1 }} / {{ images.length }}</text>
    </view>

    <view v-if="isShowCloseBtn" class="see-image-preview__close" role="button" :aria-label="'关闭'" @tap.stop="close">
      <text class="see-image-preview__close-icon">×</text>
    </view>

    <slot :index="current" :image="images[current]" :scale="scale" />
  </view>
  <!-- #endif -->
</template>

<script lang="ts" setup>
/**
 * SeeImagePreview 图片预览
 * @description 全屏图片预览，支持左右滑动、双击/捏合缩放、页码指示、关闭按钮与点击关闭，H5 / 小程序 / App 通用
 * @tutorial https://www.seeuui.cn/components/image-preview/
 * @property {Boolean} show 是否显示（v-model:show）
 * @property {Array} images 图片 URL 列表
 * @property {Number} startPosition 起始位置
 * @property {Boolean} isShowIndex 是否显示页码
 * @property {Boolean} isShowCloseBtn 是否显示关闭按钮
 * @property {Boolean} isCloseOnClickImage 点击图片是否关闭
 * @property {Boolean} isCloseOnClickOverlay 点击遮罩是否关闭
 * @property {Boolean} isLoop 是否循环
 * @property {String} overlayBackground 遮罩背景色
 * @property {Number} zIndex 层级
 * @property {Number} duration 动画时长
 * @property {Boolean} isLockScroll 是否锁定背景滚动
 * @property {String} mode 图片裁剪模式
 * @property {Boolean} isZoomable 是否允许缩放
 * @property {Number} maxZoom 最大缩放倍数
 * @property {Number} doubleTapZoom 双击目标缩放倍数
 * @event {Function} onChange 切换图片
 * @event {Function} onClose 关闭
 * @event {Function} onOpen 打开
 * @event {Function} onScale 缩放变化
 */
import { computed, onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { raf, cancelRaf, type RafHandle } from '../../utils/shared/raf'
import { useLockScroll } from '../../utils/hooks/useLockScroll'
import type { SeeImagePreviewProps, SeeImagePreviewEmits } from './type'

defineOptions({ name: 'SeeImagePreview' })

const props = withDefaults(defineProps<SeeImagePreviewProps>(), {
  show: false,
  images: () => [],
  startPosition: 0,
  isShowIndex: true,
  isShowCloseBtn: true,
  isCloseOnClickImage: true,
  isCloseOnClickOverlay: true,
  isLoop: true,
  overlayBackground: 'rgba(0, 0, 0, 0.9)',
  zIndex: 2000,
  duration: 300,
  isLockScroll: true,
  mode: 'aspectFit',
  isZoomable: true,
  maxZoom: 3,
  doubleTapZoom: 2,
  ariaLabel: '图片预览'
})

const emit = defineEmits<SeeImagePreviewEmits>()

const visible = ref(false)
const isShow = ref(false)
const current = ref(0)
let closeTimer: ReturnType<typeof setTimeout> | null = null
let enterTimer: ReturnType<typeof setTimeout> | null = null
let tapTimer: ReturnType<typeof setTimeout> | null = null
let isUnmounted = false

const scale = ref(1)
const translateX = ref(0)
const translateY = ref(0)
const isPinching = ref(false)

let lastTapAt = 0
let pinchStartDistance = 0
let pinchStartScale = 1
let panStartX = 0
let panStartY = 0
let panOriginX = 0
let panOriginY = 0
let moving = false

const lockFlag = computed(() => props.isLockScroll && props.show) as Ref<boolean>
useLockScroll(lockFlag)

const clampIndex = (index: number) => {
  const len = props.images?.length || 0
  if (len <= 0) return 0
  return Math.min(Math.max(0, index), len - 1)
}

const clampScale = (value: number) => {
  const max = props.maxZoom > 1 ? props.maxZoom : 3
  return Math.min(Math.max(1, value), max)
}

const rootStyle = computed(() => ({
  zIndex: props.zIndex,
  backgroundColor: props.overlayBackground,
  transition: `opacity ${props.duration}ms ease`
}))

const zoomStyle = computed(() => ({
  transform: `translate3d(${translateX.value}px, ${translateY.value}px, 0) scale(${scale.value})`,
  transition: isPinching.value || moving ? 'none' : 'transform 0.2s ease'
}))

const isSwipeDisabled = computed(() => scale.value > 1.01 || isPinching.value)

const resetZoom = () => {
  scale.value = 1
  translateX.value = 0
  translateY.value = 0
  isPinching.value = false
  moving = false
  emit('onScale', 1)
}

const setScale = (next: number, keepCenter = true) => {
  const clamped = clampScale(next)
  scale.value = clamped
  if (clamped <= 1.01) {
    translateX.value = 0
    translateY.value = 0
  } else if (!keepCenter) {
    // leave translate as-is
  }
  emit('onScale', clamped)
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

const clearTapTimer = () => {
  if (tapTimer) {
    clearTimeout(tapTimer)
    tapTimer = null
  }
}

const open = () => {
  clearCloseTimer()
  clearEnterTimer()
  clearTapTimer()
  current.value = clampIndex(props.startPosition)
  resetZoom()
  visible.value = true
  enterTimer = setTimeout(() => {
    enterTimer = null
    if (isUnmounted) return
    isShow.value = true
  }, 16)
  emit('onOpen')
}

const close = () => {
  if (!props.show && !isShow.value) return
  clearEnterTimer()
  clearTapTimer()
  isShow.value = false
  emit('update:show', false)
  emit('onClose')
  clearCloseTimer()
  closeTimer = setTimeout(() => {
    closeTimer = null
    if (isUnmounted) return
    visible.value = false
    resetZoom()
  }, props.duration)
}

watch(
  () => props.show,
  (val) => {
    if (val) open()
    else if (visible.value) {
      clearEnterTimer()
      clearTapTimer()
      isShow.value = false
      clearCloseTimer()
      closeTimer = setTimeout(() => {
        closeTimer = null
        if (isUnmounted) return
        visible.value = false
        resetZoom()
      }, props.duration)
      emit('onClose')
    }
  },
  { immediate: true }
)

watch(
  () => props.startPosition,
  (val) => {
    if (props.show) current.value = clampIndex(val)
  }
)

const handleSwiperChange = (e: { detail?: { current?: number } }) => {
  const next = clampIndex(e?.detail?.current ?? 0)
  if (next === current.value) return
  current.value = next
  resetZoom()
  emit('onChange', next)
}

const handleOverlayTap = () => {
  if (scale.value > 1.01) {
    resetZoom()
    return
  }
  if (props.isCloseOnClickOverlay) close()
}

const handleImageAreaTap = () => {
  if (scale.value > 1.01) {
    resetZoom()
    return
  }
  if (props.isCloseOnClickOverlay) close()
}

const handleZoomTap = () => {
  // single tap close is handled after double-tap window in touchend; keep for platforms that only emit tap
  if (!props.isZoomable && props.isCloseOnClickImage && scale.value <= 1.01) {
    close()
  }
}

type TouchLike = { clientX?: number; pageX?: number; clientY?: number; pageY?: number }

const listTouches = (list: TouchList | TouchLike[] | undefined | null): TouchLike[] => {
  if (!list) return []
  if (Array.isArray(list)) return list
  const out: TouchLike[] = []
  for (let i = 0; i < list.length; i++) out.push(list.item(i) as TouchLike)
  return out
}

const getTouchPoint = (touch: TouchLike) => ({
  x: touch.clientX ?? touch.pageX ?? 0,
  y: touch.clientY ?? touch.pageY ?? 0
})

const distanceBetween = (a: TouchLike, b: TouchLike) => {
  const pa = getTouchPoint(a)
  const pb = getTouchPoint(b)
  const dx = pa.x - pb.x
  const dy = pa.y - pb.y
  return Math.sqrt(dx * dx + dy * dy)
}

/** Coalesce preview pinch/pan writes to one frame. Snapshot values; touch lists may be recycled. */
let moveRaf: RafHandle = 0
let pendingKind: 'pinch' | 'pan' | null = null
let pendingScale = 1
let pendingX = 0
let pendingY = 0

const cancelMoveRaf = () => {
  if (moveRaf) {
    cancelRaf(moveRaf)
    moveRaf = 0
  }
}

onBeforeUnmount(() => {
  isUnmounted = true
  clearCloseTimer()
  clearEnterTimer()
  clearTapTimer()
  cancelMoveRaf()
})

const flushPendingMove = () => {
  moveRaf = 0
  const kind = pendingKind
  pendingKind = null
  if (kind === 'pinch') {
    scale.value = pendingScale
    if (pendingScale <= 1.01) {
      translateX.value = 0
      translateY.value = 0
    }
  } else if (kind === 'pan') {
    translateX.value = pendingX
    translateY.value = pendingY
  }
}

const scheduleMoveFlush = () => {
  if (moveRaf) return
  moveRaf = raf(() => {
    flushPendingMove()
  })
}

const onTouchStart = (e: TouchEvent) => {
  if (!props.isZoomable) return
  const touches = listTouches(e.touches)
  if (touches.length >= 2) {
    isPinching.value = true
    moving = true
    pinchStartDistance = distanceBetween(touches[0], touches[1]) || 1
    pinchStartScale = scale.value
    return
  }
  if (touches.length === 1 && scale.value > 1.01) {
    moving = true
    const p = getTouchPoint(touches[0])
    panStartX = p.x
    panStartY = p.y
    panOriginX = translateX.value
    panOriginY = translateY.value
  }
}

const onTouchMove = (e: TouchEvent) => {
  if (!props.isZoomable) return
  const touches = listTouches(e.touches)
  if (touches.length >= 2 && isPinching.value) {
    const dist = distanceBetween(touches[0], touches[1]) || 1
    const next = clampScale((dist / pinchStartDistance) * pinchStartScale)
    pendingKind = 'pinch'
    pendingScale = next
    scheduleMoveFlush()
    return
  }
  if (touches.length === 1 && scale.value > 1.01) {
    const p = getTouchPoint(touches[0])
    pendingKind = 'pan'
    pendingX = panOriginX + (p.x - panStartX)
    pendingY = panOriginY + (p.y - panStartY)
    scheduleMoveFlush()
  }
}

const onTouchEnd = (e: TouchEvent) => {
  cancelMoveRaf()
  flushPendingMove()
  if (!props.isZoomable) {
    if (props.isCloseOnClickImage) close()
    return
  }

  const remains = listTouches(e.touches).length
  if (isPinching.value && remains < 2) {
    isPinching.value = false
    moving = false
    setScale(scale.value)
    if (scale.value <= 1.01) resetZoom()
    return
  }

  if (remains === 0) {
    moving = false
    if (scale.value <= 1.01) {
      translateX.value = 0
      translateY.value = 0
    }

    const now = Date.now()
    if (now - lastTapAt < 280) {
      lastTapAt = 0
      if (scale.value > 1.01) {
        resetZoom()
      } else {
        setScale(props.doubleTapZoom > 1 ? props.doubleTapZoom : 2)
      }
      return
    }
    lastTapAt = now

    // delayed single-tap close when not zoomed
    clearTapTimer()
    tapTimer = setTimeout(() => {
      tapTimer = null
      if (isUnmounted) return
      if (lastTapAt && Date.now() - lastTapAt >= 280 && scale.value <= 1.01 && props.isCloseOnClickImage) {
        lastTapAt = 0
        close()
      }
    }, 300)
  }
}
</script>

<style lang="scss" scoped>
.see-image-preview {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  box-sizing: border-box;
}

.see-image-preview--active {
  opacity: 1;
}

.see-image-preview__swiper {
  width: 100%;
  height: 100%;
}

.see-image-preview__item {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.see-image-preview__zoom {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  transform-origin: center center;
  will-change: transform;
}

.see-image-preview__image {
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.see-image-preview__index {
  position: absolute;
  top: calc(24rpx + env(safe-area-inset-top));
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.see-image-preview__index-text {
  padding: 8rpx 20rpx;
  border-radius: 24rpx;
  background: rgba(0, 0, 0, 0.35);
  color: var(--see-dark-text, #fff);
  font-size: 26rpx;
  line-height: 1.4;
}

.see-image-preview__close {
  position: absolute;
  top: calc(16rpx + env(safe-area-inset-top));
  right: 24rpx;
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.35);
}

.see-image-preview__close-icon {
  color: var(--see-dark-text, #fff);
  font-size: 44rpx;
  line-height: 1;
}
</style>
