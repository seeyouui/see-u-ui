<template>
  <view
    v-if="visible"
    class="see-curtain"
    :class="{ 'see-curtain--show': isShow }"
    :style="rootStyle"
    role="dialog"
    aria-modal="true"
    :aria-label="ariaLabel"
    @touchmove.stop.prevent
    @tap="handleOverlayTap"
  >
    <view class="see-curtain__panel" :class="panelClass" :style="panelStyle" @tap.stop="onPanelTap">
      <view
        v-if="isShowCloseBtn && isCloseInset"
        class="see-curtain__close see-curtain__close--inset"
        role="button"
        :aria-label="closeAriaLabel"
        @tap.stop="handleCloseClick"
      >
        <slot name="close">
          <text class="see-curtain__close-icon">×</text>
        </slot>
      </view>

      <view
        v-if="isShowCloseBtn && closePosition === 'top'"
        class="see-curtain__close see-curtain__close--top"
        role="button"
        :aria-label="closeAriaLabel"
        @tap.stop="handleCloseClick"
      >
        <slot name="close">
          <text class="see-curtain__close-icon">×</text>
        </slot>
      </view>

      <view
        v-if="isShowCloseBtn && (closePosition === 'top-left' || closePosition === 'top-right')"
        class="see-curtain__close"
        :class="cornerCloseClass"
        role="button"
        :aria-label="closeAriaLabel"
        @tap.stop="handleCloseClick"
      >
        <slot name="close">
          <text class="see-curtain__close-icon">×</text>
        </slot>
      </view>

      <view class="see-curtain__body" role="button" :aria-label="src ? '查看详情' : undefined" @tap="handleContentClick">
        <slot>
          <image v-if="src" class="see-curtain__image" :src="src" :mode="mode" :style="imageStyle" @load="handleLoad" @error="handleError"></image>
        </slot>
      </view>

      <view
        v-if="isShowCloseBtn && closePosition === 'bottom'"
        class="see-curtain__close see-curtain__close--bottom"
        role="button"
        :aria-label="closeAriaLabel"
        @tap.stop="handleCloseClick"
      >
        <slot name="close">
          <text class="see-curtain__close-icon">×</text>
        </slot>
      </view>

      <view
        v-if="isShowCloseBtn && (closePosition === 'bottom-left' || closePosition === 'bottom-right')"
        class="see-curtain__close"
        :class="cornerCloseClass"
        role="button"
        :aria-label="closeAriaLabel"
        @tap.stop="handleCloseClick"
      >
        <slot name="close">
          <text class="see-curtain__close-icon">×</text>
        </slot>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeCurtain 幕帘
 * @description 活动/公告幕帘弹窗：居中展示图片或自定义内容，可配置关闭按钮位置与点击跳转
 * @tutorial https://www.seeuui.cn/components/curtain/
 */
import { computed, ref, watch, onBeforeUnmount, type Ref } from 'vue'
import { useLockScroll } from '../../utils/hooks/useLockScroll'
import type { SeeCurtainProps, SeeCurtainEmits } from './type'

defineOptions({ name: 'SeeCurtain' })

const props = withDefaults(defineProps<SeeCurtainProps>(), {
  show: false,
  src: '',
  width: '560rpx',
  mode: 'widthFix',
  radius: '16rpx',
  to: '',
  closePosition: 'bottom',
  isShowCloseBtn: true,
  isCloseOnClickOverlay: false,
  isCloseOnClickImage: false,
  isLockScroll: true,
  overlayBackground: 'var(--see-overlay-bg)',
  zIndex: 2000,
  duration: 300,
  closeAriaLabel: '关闭',
  ariaLabel: '活动弹窗'
})

const emit = defineEmits<SeeCurtainEmits>()

const visible = ref(false)
const isShow = ref(false)
let closeTimer: ReturnType<typeof setTimeout> | null = null
let enterTimer: ReturnType<typeof setTimeout> | null = null
let isUnmounted = false

const cleanupTimers = () => {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = null
  }
  if (enterTimer) {
    clearTimeout(enterTimer)
    enterTimer = null
  }
}

const isCloseInset = computed(() => props.closePosition === 'inset')

const panelClass = computed(() => ['see-curtain__panel--close-' + props.closePosition, { 'see-curtain__panel--show': isShow.value }])

const cornerCloseClass = computed(() => 'see-curtain__close--' + props.closePosition)

const lockFlag = computed(() => props.isLockScroll && props.show) as Ref<boolean>
useLockScroll(lockFlag)

watch(
  () => props.show,
  (val) => {
    cleanupTimers()
    if (val) {
      visible.value = true
      enterTimer = setTimeout(() => {
        enterTimer = null
        if (isUnmounted || !props.show) return
        isShow.value = true
      }, 16)
      emit('onOpen')
    } else {
      isShow.value = false
      closeTimer = setTimeout(() => {
        closeTimer = null
        if (isUnmounted) return
        visible.value = false
        emit('onClose')
      }, props.duration)
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  isUnmounted = true
  cleanupTimers()
  isShow.value = false
})

const rootStyle = computed(() => ({
  zIndex: props.zIndex,
  backgroundColor: props.overlayBackground,
  transitionDuration: props.duration + 'ms'
}))

const panelStyle = computed(() => ({
  width: props.width,
  transitionDuration: props.duration + 'ms'
}))

const imageStyle = computed(() => ({
  borderRadius: props.radius,
  width: '100%'
}))

const close = () => {
  if (!props.show) return
  emit('update:show', false)
}

const handleOverlayTap = () => {
  if (props.isCloseOnClickOverlay) close()
}

const handleCloseClick = () => {
  emit('onClickClose')
  close()
}

const onPanelTap = () => {}

const navigateTo = (url: string) => {
  if (!url) return
  if (/^https?:\/\//i.test(url)) {
    // #ifdef APP-PLUS
    plus.runtime.openURL(url)
    // #endif
    // #ifdef H5
    window.open(url)
    // #endif
    // #ifdef MP
    uni.setClipboardData({
      data: url,
      success: () => {
        uni.showToast({ title: '链接已复制', icon: 'none' })
      }
    })
    // #endif
    return
  }
  uni.navigateTo({ url })
}

const handleContentClick = () => {
  emit('onClick')
  if (props.to) navigateTo(props.to)
  if (props.isCloseOnClickImage) close()
}

const handleLoad = (event: unknown) => emit('onLoad', event)
const handleError = (event: unknown) => emit('onError', event)
</script>

<style lang="scss" scoped>
.see-curtain {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  opacity: 0;
  transition-property: opacity;
  transition-timing-function: ease;

  &--show {
    opacity: 1;
  }

  &__panel {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    max-width: 90vw;
    transform: scale(0.85);
    opacity: 0;
    transition-property: transform, opacity;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);

    &--show {
      transform: scale(1);
      opacity: 1;
    }
  }

  &__body {
    width: 100%;
    overflow: hidden;
  }

  &__image {
    display: block;
    width: 100%;
    vertical-align: top;
  }

  &__close {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 64rpx;
    height: 64rpx;
    border-radius: 50%;
    border: 2rpx solid rgba(255, 255, 255, 0.85);
    background: rgba(0, 0, 0, 0.25);
    box-sizing: border-box;

    &--top {
      margin-bottom: 24rpx;
    }

    &--bottom {
      margin-top: 32rpx;
    }

    &--inset {
      position: absolute;
      top: 16rpx;
      right: 16rpx;
      z-index: 2;
    }

    &--top-left,
    &--top-right,
    &--bottom-left,
    &--bottom-right {
      position: absolute;
      z-index: 2;
    }

    &--top-left {
      top: 0;
      left: 0;
      transform: translate(-30%, -30%);
    }

    &--top-right {
      top: 0;
      right: 0;
      transform: translate(30%, -30%);
    }

    &--bottom-left {
      bottom: 0;
      left: 0;
      transform: translate(-30%, 30%);
    }

    &--bottom-right {
      bottom: 0;
      right: 0;
      transform: translate(30%, 30%);
    }
  }

  &__close-icon {
    color: #fff;
    font-size: 40rpx;
    line-height: 1;
  }
}
</style>
