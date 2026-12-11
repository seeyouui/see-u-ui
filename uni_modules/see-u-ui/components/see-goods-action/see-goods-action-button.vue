<template>
  <view
    class="see-goods-action-button"
    :class="[
      'see-goods-action-button--' + type,
      {
        'see-goods-action-button--disabled': isDisabled || isLoading
      }
    ]"
    :style="buttonStyle"
    role="button"
    :aria-label="resolvedAriaLabel"
    :aria-disabled="isDisabled || isLoading ? 'true' : 'false'"
    :aria-busy="isLoading ? 'true' : 'false'"
    @tap="handleClick"
  >
    <text class="see-goods-action-button__text">
      <slot>{{ isLoading ? '加载中...' : text }}</slot>
    </text>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeGoodsActionButton 商品导航操作按钮
 * @description 商品导航右侧主操作按钮，多个按钮并排时自动圆角拼接
 * @tutorial https://www.seeuui.cn/components/goods-action/
 */
import { computed } from 'vue'
import type { SeeGoodsActionButtonProps, SeeGoodsActionButtonEmits } from './type'

defineOptions({ name: 'SeeGoodsActionButton' })

const props = withDefaults(defineProps<SeeGoodsActionButtonProps>(), {
  text: '',
  type: 'primary',
  color: '',
  isDisabled: false,
  isLoading: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeGoodsActionButtonEmits>()

const buttonStyle = computed(() => {
  if (!props.color) return undefined
  return {
    background: props.color,
    borderColor: props.color
  }
})

const resolvedAriaLabel = computed(() => props.ariaLabel || props.text || '操作按钮')

const handleClick = () => {
  if (props.isDisabled || props.isLoading) return
  emit('onClick')
}
</script>

<style lang="scss" scoped>
.see-goods-action-button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  height: 72rpx;
  margin: 14rpx 8rpx;
  padding: 0 16rpx;
  border-radius: 999rpx;
  box-sizing: border-box;
  background: var(--see-primary, #3c9cff);
  color: var(--see-dark-text, #fff);
}

.see-goods-action-button:last-child {
  margin-right: 16rpx;
}

.see-goods-action-button--primary {
  background: var(--see-primary, #3c9cff);
}

.see-goods-action-button--success {
  background: var(--see-success, #5ac725);
}

.see-goods-action-button--warning {
  background: var(--see-warning, #f9ae3d);
}

.see-goods-action-button--error {
  background: var(--see-error, #f56c6c);
}

.see-goods-action-button--info {
  background: var(--see-info, #909399);
}

.see-goods-action-button--disabled {
  opacity: 0.5;
  pointer-events: none;
}

.see-goods-action-button__text {
  font-size: 28rpx;
  font-weight: 500;
  color: var(--see-dark-text, #fff);
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
