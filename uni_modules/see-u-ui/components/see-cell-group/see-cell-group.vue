<template>
  <view
    :class="[
      'see-cell-group',
      {
        'see-cell-group--inset': props.isInset,
        'see-cell-group--border': props.border && !props.isInset,
        'see-cell-group--inset-border': props.border && props.isInset
      }
    ]"
    role="group"
    :aria-label="groupAriaLabel"
  >
    <view v-if="props.title || $slots.title" class="see-cell-group__title">
      <slot name="title">
        <text class="see-cell-group__title-text">{{ props.title }}</text>
      </slot>
    </view>
    <view class="see-cell-group__body">
      <slot />
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeCellGroup 单元格分组
 * @description 包裹多个 SeeCell：支持分组标题、圆角卡片（inset）、外边框；末行自动去底边框。
 * @tutorial https://www.seeuui.cn/components/cell-group/
 * @property {String} title 分组标题
 * @property {Boolean} isInset 圆角卡片样式
 * @property {Boolean} border 是否显示外边框
 * @property {String} ariaLabel 无障碍标签
 */
import { computed } from 'vue'
import type { SeeCellGroupProps } from './type'

defineOptions({ name: 'SeeCellGroup' })

const props = withDefaults(defineProps<SeeCellGroupProps>(), {
  title: '',
  isInset: false,
  border: true,
  ariaLabel: ''
})

const groupAriaLabel = computed(() => props.ariaLabel || props.title || undefined)
</script>

<style lang="scss" scoped>
.see-cell-group {
  &__title {
    padding: 24rpx 30rpx 12rpx;
  }

  &__title-text {
    font-size: 26rpx;
    color: var(--see-tips-color);
    line-height: 1.4;
  }

  &__body {
    background-color: var(--see-bg-color);
    overflow: hidden;
  }

  &--border &__body {
    border-top: 1px solid var(--see-border-color);
    border-bottom: 1px solid var(--see-border-color);
  }

  &--inset {
    margin: 0 24rpx;

    .see-cell-group__title {
      padding-left: 12rpx;
      padding-right: 12rpx;
    }

    .see-cell-group__body {
      border-radius: 16rpx;
    }
  }

  &--inset-border &__body {
    border: 1px solid var(--see-border-color);
  }

  /* 分组内末行 Cell 去掉底边框，避免与组底边框叠线 */
  :deep(.see-cell--border:last-child) {
    border-bottom: none;
  }
}
</style>
