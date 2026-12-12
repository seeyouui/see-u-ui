<template>
  <see-popup
    :show="show"
    :position="placement"
    :z-index="zIndex"
    :duration="duration"
    :is-overlay="isOverlay"
    :is-close-on-click-overlay="isCloseOnClickOverlay"
    :is-lock-scroll="isLockScroll"
    :is-safe-area="false"
    :is-round="false"
    :is-show-header="false"
    :is-show-close-btn="false"
    :before-close="beforeClose"
    :title="title || ariaLabel"
    @on-open="emit('onOpen')"
    @on-opened="emit('onOpened')"
    @on-close="emit('onClose')"
    @on-closed="emit('onClosed')"
    @on-click-overlay="emit('onClickOverlay')"
    @update:show="(v: boolean) => emit('update:show', v)"
  >
    <view class="see-drawer" :class="drawerClass" :style="drawerStyle" role="dialog" aria-modal="true" :aria-label="resolvedAriaLabel">
      <view v-if="showHeader" class="see-drawer__header">
        <slot name="header">
          <text class="see-drawer__title">{{ title }}</text>
        </slot>
        <view v-if="isShowCloseBtn" class="see-drawer__close" role="button" :aria-label="closeAriaLabel" @tap.stop="handleCloseClick">
          <slot name="close">
            <text class="see-drawer__close-icon">×</text>
          </slot>
        </view>
      </view>

      <view
        v-else-if="isShowCloseBtn"
        class="see-drawer__close see-drawer__close--floating"
        role="button"
        :aria-label="closeAriaLabel"
        @tap.stop="handleCloseClick"
      >
        <slot name="close">
          <text class="see-drawer__close-icon">×</text>
        </slot>
      </view>

      <scroll-view class="see-drawer__body" scroll-y :show-scrollbar="false">
        <slot />
      </scroll-view>

      <view v-if="$slots.footer" class="see-drawer__footer">
        <slot name="footer" />
      </view>
    </view>
  </see-popup>
</template>

<script lang="ts" setup>
/**
 * SeeDrawer 抽屉
 * @description 侧边抽屉：从左/右侧滑出，支持标题栏、关闭按钮、页脚与自定义宽度，基于 SeePopup
 * @tutorial https://www.seeuui.cn/components/drawer/
 */
import { computed, useSlots } from 'vue'
import SeePopup from '../see-popup/see-popup.vue'
import type { SeeDrawerEmits, SeeDrawerExpose, SeeDrawerProps } from './type'

defineOptions({ name: 'SeeDrawer' })

const props = withDefaults(defineProps<SeeDrawerProps>(), {
  show: false,
  placement: 'left',
  size: '70%',
  title: '',
  isShowHeader: false,
  isShowCloseBtn: true,
  isOverlay: true,
  isCloseOnClickOverlay: true,
  isLockScroll: true,
  isSafeArea: true,
  zIndex: 1000,
  duration: 300,
  beforeClose: null,
  ariaLabel: ''
})

const emit = defineEmits<SeeDrawerEmits>()
const slots = useSlots()

const showHeader = computed(() => props.isShowHeader || !!props.title || !!slots.header)

const resolvedAriaLabel = computed(() => props.ariaLabel || props.title || '抽屉')

const closeAriaLabel = '关闭'

const drawerClass = computed(() => [
  'see-drawer--' + props.placement,
  {
    'see-drawer--safe-area': props.isSafeArea,
    'see-drawer--has-footer': !!slots.footer
  }
])

const normalizeSize = (size: string | number) => {
  if (typeof size === 'number') return size + 'px'
  return size
}

const drawerStyle = computed(() => ({
  width: normalizeSize(props.size)
}))

const close = () => {
  if (!props.show) return
  emit('update:show', false)
}

const open = () => {
  if (props.show) return
  emit('update:show', true)
}

const handleCloseClick = () => {
  emit('onClickClose')
  close()
}

defineExpose<SeeDrawerExpose>({ open, close })
</script>

<style lang="scss" scoped>
.see-drawer {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  background-color: var(--see-bg-color);
  color: var(--see-main-color);

  &__header {
    position: relative;
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    min-height: 88rpx;
    padding: 0 88rpx 0 32rpx;
    border-bottom: 1px solid var(--see-border-four-color);
  }

  &__title {
    font-size: 32rpx;
    font-weight: 600;
    line-height: 1.4;
    color: var(--see-main-color);
  }

  &__close {
    position: absolute;
    top: 50%;
    right: 16rpx;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 64rpx;
    height: 64rpx;
    transform: translateY(-50%);

    &--floating {
      top: 16rpx;
      right: 16rpx;
      transform: none;
    }
  }

  &__close-icon {
    font-size: 40rpx;
    line-height: 1;
    color: var(--see-tips-color);
  }

  &__body {
    box-sizing: border-box;
    flex: 1;
    width: 100%;
    height: 0;
    min-height: 0;
  }

  &__footer {
    flex-shrink: 0;
    padding: 24rpx 32rpx;
    border-top: 1px solid var(--see-border-four-color);
  }

  &--safe-area .see-drawer__footer {
    padding-bottom: calc(24rpx + constant(safe-area-inset-bottom));
    padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  }

  &--safe-area:not(.see-drawer--has-footer) .see-drawer__body {
    padding-bottom: constant(safe-area-inset-bottom);
    padding-bottom: env(safe-area-inset-bottom);
  }
}
</style>
