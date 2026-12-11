<template>
  <view
    class="see-goods-action-icon"
    :class="{ 'see-goods-action-icon--disabled': isDisabled }"
    role="button"
    :aria-label="resolvedAriaLabel"
    :aria-disabled="isDisabled ? 'true' : 'false'"
    @tap="handleClick"
  >
    <view class="see-goods-action-icon__icon-wrap">
      <slot name="icon">
        <text class="see-goods-action-icon__icon" :style="iconStyle">{{ icon }}</text>
      </slot>
      <view v-if="isDot" class="see-goods-action-icon__dot" />
      <view v-else-if="badge !== '' && badge !== undefined && badge !== null" class="see-goods-action-icon__badge">
        <text class="see-goods-action-icon__badge-text">{{ displayBadge }}</text>
      </view>
    </view>
    <text v-if="text || $slots.default" class="see-goods-action-icon__text">
      <slot>{{ text }}</slot>
    </text>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeGoodsActionIcon 商品导航图标按钮
 * @description 商品导航左侧图标按钮，支持徽标与红点
 * @tutorial https://www.seeuui.cn/components/goods-action/
 */
import { computed } from 'vue'
import type { SeeGoodsActionIconProps, SeeGoodsActionIconEmits } from './type'

defineOptions({ name: 'SeeGoodsActionIcon' })

const props = withDefaults(defineProps<SeeGoodsActionIconProps>(), {
  icon: '',
  text: '',
  color: '',
  badge: '',
  isDot: false,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeGoodsActionIconEmits>()

const iconStyle = computed(() => (props.color ? { color: props.color } : undefined))

const resolvedAriaLabel = computed(() => props.ariaLabel || props.text || '操作')

const displayBadge = computed(() => {
  const n = Number(props.badge)
  if (!Number.isNaN(n) && n > 99) return '99+'
  return String(props.badge)
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}
</script>

<style lang="scss" scoped>
.see-goods-action-icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  min-width: 96rpx;
  padding: 0 8rpx;
  box-sizing: border-box;
}

.see-goods-action-icon--disabled {
  opacity: 0.45;
  pointer-events: none;
}

.see-goods-action-icon__icon-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44rpx;
  height: 44rpx;
}

.see-goods-action-icon__icon {
  font-size: 40rpx;
  line-height: 1;
  color: var(--see-text-color, #323233);
}

.see-goods-action-icon__text {
  margin-top: 6rpx;
  font-size: 20rpx;
  color: var(--see-tips-color, #969799);
  line-height: 1.2;
}

.see-goods-action-icon__dot {
  position: absolute;
  top: -4rpx;
  right: -4rpx;
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: var(--see-error, #f56c6c);
}

.see-goods-action-icon__badge {
  position: absolute;
  top: -10rpx;
  right: -20rpx;
  min-width: 28rpx;
  height: 28rpx;
  padding: 0 8rpx;
  border-radius: 28rpx;
  background: var(--see-error, #f56c6c);
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.see-goods-action-icon__badge-text {
  font-size: 18rpx;
  color: var(--see-dark-text, #fff);
  line-height: 1;
}
</style>
