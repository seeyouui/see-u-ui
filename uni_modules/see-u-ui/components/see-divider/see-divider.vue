<template>
  <view
    class="see-divider"
    :class="rootClass"
    :style="rootStyle"
    role="separator"
    :aria-orientation="isVertical ? 'vertical' : 'horizontal'"
    :aria-label="ariaLabel || undefined"
  >
    <template v-if="!isVertical && hasContent">
      <view class="see-divider__line see-divider__line--left" aria-hidden="true" />
      <view class="see-divider__content">
        <slot>
          <text class="see-divider__text" :style="textStyle">{{ content }}</text>
        </slot>
      </view>
      <view class="see-divider__line see-divider__line--right" aria-hidden="true" />
    </template>
    <view v-else class="see-divider__line see-divider__line--full" aria-hidden="true" />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeDivider 分割线
 * @description 水平/垂直分割线，支持虚线、hairline、中间文案与左右对齐（区别于纯线条 SeeLine）
 * @tutorial https://www.seeuui.cn/components/divider/
 */
import { computed, useSlots } from 'vue'
import type { SeeDividerProps } from './type'

defineOptions({ name: 'SeeDivider' })

const props = withDefaults(defineProps<SeeDividerProps>(), {
  isDashed: false,
  isHairline: true,
  isVertical: false,
  contentPosition: 'center',
  content: '',
  lineColor: 'var(--see-border-four-color)',
  textColor: 'var(--see-tips-color)',
  fontSize: '26rpx',
  margin: '0',
  verticalHeight: '32rpx',
  ariaLabel: ''
})

const slots = useSlots()

const hasContent = computed(() => Boolean(props.content) || Boolean(slots.default))

const rootClass = computed(() => [
  {
    'see-divider--dashed': props.isDashed,
    'see-divider--hairline': props.isHairline,
    'see-divider--vertical': props.isVertical,
    'see-divider--with-content': !props.isVertical && hasContent.value,
    [`see-divider--content-${props.contentPosition}`]: !props.isVertical && hasContent.value
  }
])

const rootStyle = computed(() => {
  const style: Record<string, string> = {
    margin: props.margin,
    '--see-divider-line-color': props.lineColor
  }
  if (props.isVertical) {
    style.height = props.verticalHeight
  }
  return style
})

const textStyle = computed(() => ({
  color: props.textColor,
  fontSize: props.fontSize
}))
</script>

<style lang="scss" scoped>
.see-divider {
  display: flex;
  align-items: center;
  width: 100%;
  margin: 32rpx 0;
  color: var(--see-tips-color);
  font-size: 26rpx;
  border-color: var(--see-divider-line-color, var(--see-border-four-color));

  &--vertical {
    display: inline-flex;
    width: auto;
    height: 32rpx;
    margin: 0 16rpx;
    flex-direction: column;
  }

  &__line {
    flex: 1;
    height: 0;
    border-bottom-width: 1px;
    border-bottom-style: solid;
    border-bottom-color: var(--see-divider-line-color, var(--see-border-four-color));
  }

  &--hairline &__line {
    transform: scaleY(0.5);
    transform-origin: center;
  }

  &--dashed &__line {
    border-bottom-style: dashed;
  }

  &--vertical &__line {
    flex: none;
    width: 0;
    height: 100%;
    border-bottom: none;
    border-left-width: 1px;
    border-left-style: solid;
    border-left-color: var(--see-divider-line-color, var(--see-border-four-color));
    transform: none;
  }

  &--vertical.see-divider--hairline &__line {
    transform: scaleX(0.5);
    transform-origin: center;
  }

  &--vertical.see-divider--dashed &__line {
    border-left-style: dashed;
  }

  &__content {
    display: flex;
    align-items: center;
    padding: 0 24rpx;
    max-width: 80%;
  }

  &__text {
    line-height: 1.4;
    white-space: nowrap;
  }

  &--content-left &__line--left {
    max-width: 10%;
    flex: 0 0 10%;
  }

  &--content-right &__line--right {
    max-width: 10%;
    flex: 0 0 10%;
  }
}
</style>
