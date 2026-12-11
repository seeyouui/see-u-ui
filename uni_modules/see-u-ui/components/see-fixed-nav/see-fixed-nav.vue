<template>
  <view class="see-fixed-nav-root" :style="{ zIndex: String(zIndex) }">
    <view v-if="isOverlay && show" class="see-fixed-nav__overlay" :style="{ zIndex: String(zIndex) }" @tap="handleOverlayClick" />

    <view
      class="see-fixed-nav"
      :class="rootClass"
      :style="rootStyle"
      role="navigation"
      :aria-label="ariaLabel"
      :aria-expanded="show ? 'true' : 'false'"
    >
      <view class="see-fixed-nav__bar" :style="barStyle">
        <slot name="list">
          <view v-show="show" class="see-fixed-nav__list" role="list">
            <view
              v-for="(item, index) in list"
              :key="item.id"
              class="see-fixed-nav__item"
              :class="{ 'see-fixed-nav__item--disabled': item.isDisabled }"
              role="listitem"
              :aria-disabled="item.isDisabled ? 'true' : 'false'"
              @tap.stop="handleSelect(item, index)"
            >
              <slot name="item" :item="item" :index="index">
                <image v-if="isImageIcon(item.icon)" class="see-fixed-nav__icon-img" :src="item.icon" mode="aspectFit" />
                <text v-else-if="item.icon" class="see-fixed-nav__icon-text">{{ item.icon }}</text>
                <text class="see-fixed-nav__text">{{ item.text }}</text>
              </slot>
            </view>
          </view>
        </slot>

        <view
          class="see-fixed-nav__btn"
          role="button"
          :aria-label="show ? activeText : inactiveText"
          :aria-expanded="show ? 'true' : 'false'"
          @tap.stop="toggle"
        >
          <slot name="btn" :show="show">
            <text class="see-fixed-nav__btn-text">{{ show ? activeText : inactiveText }}</text>
            <text class="see-fixed-nav__btn-arrow">{{ position === 'left' ? (show ? '‹' : '›') : show ? '›' : '‹' }}</text>
          </slot>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeFixedNav 悬浮导航
 * @description 贴边悬浮导航：展开收起导航项、左右贴边、可选遮罩与自定义插槽
 * @tutorial https://www.seeuui.cn/components/fixed-nav/
 */
import { computed } from 'vue'
import type { FixedNavItem, SeeFixedNavEmits, SeeFixedNavProps } from './type'

defineOptions({ name: 'SeeFixedNav' })

const props = withDefaults(defineProps<SeeFixedNavProps>(), {
  show: false,
  list: () => [],
  position: 'right',
  offsetTop: 'auto',
  offsetBottom: '40%',
  activeText: '收起导航',
  inactiveText: '快速导航',
  isOverlay: true,
  isCloseOnClickOverlay: true,
  isCloseOnSelect: true,
  bgColor: 'var(--see-bg-color-secondary, #fff)',
  activeColor: 'var(--see-primary, #3c9cff)',
  color: 'var(--see-main-color, #303133)',
  zIndex: 1100,
  ariaLabel: '悬浮导航'
})

const emit = defineEmits<SeeFixedNavEmits>()

const toCssLen = (v: number | string | undefined) => {
  if (v === undefined || v === 'auto') return undefined
  return typeof v === 'number' ? `${v}px` : v
}

const isImageIcon = (icon?: string) => {
  if (!icon) return false
  return /^(https?:)?\/\//.test(icon) || icon.startsWith('data:') || /\.(png|jpe?g|gif|svg|webp)(\?|$)/i.test(icon)
}

const rootClass = computed(() => [`see-fixed-nav--${props.position}`, props.show ? 'see-fixed-nav--open' : 'see-fixed-nav--closed'])

const rootStyle = computed(() => {
  const style: Record<string, string> = {
    zIndex: String(props.zIndex + 1)
  }
  const top = toCssLen(props.offsetTop)
  const bottom = toCssLen(props.offsetBottom)
  if (top !== undefined) {
    style.top = top
    style.bottom = 'auto'
  } else if (bottom !== undefined) {
    style.bottom = bottom
    style.top = 'auto'
  }
  return style
})

const barStyle = computed(() => {
  const style: Record<string, string> = {
    background: props.bgColor,
    color: props.color
  }
  style['--see-fixed-nav-active'] = props.activeColor
  return style
})

const setShow = (next: boolean) => {
  if (next === props.show) return
  emit('update:show', next)
  emit('onChange', next)
}

const toggle = () => setShow(!props.show)

const handleOverlayClick = () => {
  emit('onClickOverlay')
  if (props.isCloseOnClickOverlay) setShow(false)
}

const handleSelect = (item: FixedNavItem, index: number) => {
  if (item.isDisabled) return
  emit('onSelect', { item, index })
  if (props.isCloseOnSelect) setShow(false)
}
</script>

<style lang="scss" scoped>
.see-fixed-nav-root {
  position: relative;
  pointer-events: none;
}

.see-fixed-nav__overlay {
  position: fixed;
  inset: 0;
  background: var(--see-overlay-bg, rgba(0, 0, 0, 0.6));
  pointer-events: auto;
}

.see-fixed-nav {
  position: fixed;
  pointer-events: auto;
  max-width: 100vw;
}

.see-fixed-nav--right {
  right: 0;
}

.see-fixed-nav--left {
  left: 0;
}

.see-fixed-nav__bar {
  display: flex;
  align-items: stretch;
  min-height: 80rpx;
  border-radius: 999rpx;
  box-shadow: var(--see-fab-shadow, 0 8rpx 24rpx rgba(0, 0, 0, 0.18));
  overflow: hidden;
}

.see-fixed-nav--right .see-fixed-nav__bar {
  flex-direction: row;
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}

.see-fixed-nav--left .see-fixed-nav__bar {
  flex-direction: row-reverse;
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}

.see-fixed-nav__list {
  display: flex;
  align-items: stretch;
  max-width: 70vw;
  overflow-x: auto;
}

.see-fixed-nav--left .see-fixed-nav__list {
  flex-direction: row-reverse;
}

.see-fixed-nav__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
  min-width: 110rpx;
  padding: 12rpx 16rpx;
  font-size: 22rpx;
  line-height: 1.2;
  white-space: nowrap;
}

.see-fixed-nav__item:active {
  opacity: 0.75;
}

.see-fixed-nav__item--disabled {
  opacity: 0.4;
  pointer-events: none;
}

.see-fixed-nav__icon-img {
  width: 40rpx;
  height: 40rpx;
}

.see-fixed-nav__icon-text {
  font-size: 32rpx;
  line-height: 1;
}

.see-fixed-nav__text {
  font-size: 22rpx;
  color: inherit;
}

.see-fixed-nav__btn {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 0 28rpx;
  background: var(--see-fixed-nav-active, var(--see-primary, #3c9cff));
  color: var(--see-dark-text, #fff);
  font-size: 26rpx;
  font-weight: 500;
  white-space: nowrap;
}

.see-fixed-nav__btn:active {
  opacity: 0.9;
}

.see-fixed-nav__btn-arrow {
  font-size: 30rpx;
  line-height: 1;
}
</style>
