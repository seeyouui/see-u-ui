<template>
  <view
    class="see-goods-action"
    :class="{ 'see-goods-action--fixed': isFixed, 'see-goods-action--safe': isSafeArea }"
    :style="rootStyle"
    role="toolbar"
    :aria-label="resolvedAriaLabel"
  >
    <slot />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeGoodsAction 商品导航
 * @description 用于商品详情页底部操作栏。左侧放置图标按钮，右侧放置主操作按钮，支持安全区与固定底部。
 * @tutorial https://www.seeuui.cn/components/goods-action/
 */
import { computed } from 'vue'
import type { SeeGoodsActionProps } from './type'

defineOptions({ name: 'SeeGoodsAction' })

const props = withDefaults(defineProps<SeeGoodsActionProps>(), {
  isFixed: true,
  isSafeArea: true,
  zIndex: 100,
  ariaLabel: ''
})

const rootStyle = computed(() => ({
  zIndex: String(props.zIndex)
}))

const resolvedAriaLabel = computed(() => props.ariaLabel || '商品导航')
</script>

<style lang="scss" scoped>
.see-goods-action {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 100rpx;
  padding-left: 8rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-bottom-bar-shadow, 0 -4rpx 16rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-goods-action--fixed {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
}

.see-goods-action--safe {
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}
</style>
