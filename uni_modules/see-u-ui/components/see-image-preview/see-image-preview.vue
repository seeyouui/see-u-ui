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
        @change="handleSwiperChange"
        @tap.stop="handleImageAreaTap"
      >
        <swiper-item v-for="(src, index) in images" :key="src + '-' + index" class="see-image-preview__item">
          <image class="see-image-preview__image" :src="src" :mode="mode" :lazy-load="false" @tap.stop="handleImageTap" />
        </swiper-item>
      </swiper>

      <view v-if="isShowIndex && images.length" class="see-image-preview__index" @tap.stop>
        <text class="see-image-preview__index-text">{{ current + 1 }} / {{ images.length }}</text>
      </view>

      <view v-if="isShowCloseBtn" class="see-image-preview__close" role="button" :aria-label="'关闭'" @tap.stop="close">
        <text class="see-image-preview__close-icon">×</text>
      </view>

      <slot :index="current" :image="images[current]" />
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
      @change="handleSwiperChange"
      @tap.stop="handleImageAreaTap"
    >
      <swiper-item v-for="(src, index) in images" :key="src + '-' + index" class="see-image-preview__item">
        <image class="see-image-preview__image" :src="src" :mode="mode" :lazy-load="false" @tap.stop="handleImageTap" />
      </swiper-item>
    </swiper>

    <view v-if="isShowIndex && images.length" class="see-image-preview__index" @tap.stop>
      <text class="see-image-preview__index-text">{{ current + 1 }} / {{ images.length }}</text>
    </view>

    <view v-if="isShowCloseBtn" class="see-image-preview__close" role="button" :aria-label="'关闭'" @tap.stop="close">
      <text class="see-image-preview__close-icon">×</text>
    </view>

    <slot :index="current" :image="images[current]" />
  </view>
  <!-- #endif -->
</template>

<script lang="ts" setup>
/**
 * SeeImagePreview 图片预览
 * @description 全屏图片预览，支持左右滑动、页码指示、关闭按钮与点击关闭，H5 / 小程序 / App 通用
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
 * @event {Function} onChange 切换图片
 * @event {Function} onClose 关闭
 * @event {Function} onOpen 打开
 */
import { computed, ref, watch, type Ref } from 'vue'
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
  ariaLabel: '图片预览'
})

const emit = defineEmits<SeeImagePreviewEmits>()

const visible = ref(false)
const isShow = ref(false)
const current = ref(0)
let closeTimer: ReturnType<typeof setTimeout> | null = null

const lockFlag = computed(() => props.isLockScroll && props.show) as Ref<boolean>
useLockScroll(lockFlag)

const clampIndex = (index: number) => {
  const len = props.images?.length || 0
  if (len <= 0) return 0
  return Math.min(Math.max(0, index), len - 1)
}

const rootStyle = computed(() => ({
  zIndex: props.zIndex,
  backgroundColor: props.overlayBackground,
  transition: `opacity ${props.duration}ms ease`
}))

const open = () => {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = null
  }
  current.value = clampIndex(props.startPosition)
  visible.value = true
  // next frame for fade-in
  setTimeout(() => {
    isShow.value = true
  }, 16)
  emit('onOpen')
}

const close = () => {
  if (!props.show && !isShow.value) return
  isShow.value = false
  emit('update:show', false)
  emit('onClose')
  closeTimer = setTimeout(() => {
    visible.value = false
    closeTimer = null
  }, props.duration)
}

watch(
  () => props.show,
  (val) => {
    if (val) open()
    else if (visible.value) {
      isShow.value = false
      closeTimer = setTimeout(() => {
        visible.value = false
        closeTimer = null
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
  emit('onChange', next)
}

const handleOverlayTap = () => {
  if (props.isCloseOnClickOverlay) close()
}

const handleImageTap = () => {
  if (props.isCloseOnClickImage) close()
}

const handleImageAreaTap = () => {
  // tapping empty swiper area (letterbox) behaves like overlay
  if (props.isCloseOnClickOverlay) close()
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
}

.see-image-preview__image {
  width: 100%;
  height: 100%;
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
