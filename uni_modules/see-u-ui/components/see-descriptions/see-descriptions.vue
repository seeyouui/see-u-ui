<template>
  <view class="see-descriptions" :class="rootClass" role="group" :aria-label="ariaLabel || title || undefined">
    <view v-if="title || $slots.title || $slots.extra" class="see-descriptions__header">
      <view class="see-descriptions__title">
        <slot name="title">{{ title }}</slot>
      </view>
      <view v-if="$slots.extra" class="see-descriptions__extra">
        <slot name="extra" />
      </view>
    </view>

    <view class="see-descriptions__body">
      <view
        v-for="(item, index) in visibleItems"
        :key="item.key ?? index"
        class="see-descriptions__item"
        :class="{ 'see-descriptions__item--bordered': bordered }"
        :style="itemStyle(item)"
        @tap="onItemTap(item, index)"
      >
        <view class="see-descriptions__label" :style="labelStyle">
          <slot name="label" :item="item" :index="index">
            <text>{{ item.label }}{{ colon ? '：' : '' }}</text>
          </slot>
        </view>
        <view class="see-descriptions__content" :style="contentStyle">
          <slot name="item" :item="item" :index="index">
            <text>{{ item.value ?? '' }}</text>
          </slot>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeDescriptions 描述列表
 * @description 成组展示多个只读字段：多列、边框、水平/垂直排版与插槽
 * @tutorial https://www.seeuui.cn/components/descriptions/
 */
import { computed } from 'vue'
import type { DescriptionsItem, SeeDescriptionsEmits, SeeDescriptionsProps } from './type'

defineOptions({ name: 'SeeDescriptions' })

const props = withDefaults(defineProps<SeeDescriptionsProps>(), {
  title: '',
  items: () => [],
  column: 1,
  bordered: false,
  size: 'default',
  layout: 'horizontal',
  labelWidth: '160rpx',
  colon: true,
  labelColor: 'var(--see-tips-color, #909399)',
  contentColor: 'var(--see-text-color, #303133)',
  ariaLabel: ''
})

const emit = defineEmits<SeeDescriptionsEmits>()

const visibleItems = computed(() => (props.items || []).filter((it) => !it.isHidden))

const columns = computed(() => Math.max(1, Number(props.column) || 1))

const rootClass = computed(() => [
  `see-descriptions--${props.size}`,
  `see-descriptions--${props.layout}`,
  {
    'see-descriptions--bordered': props.bordered
  }
])

const labelStyle = computed(() => ({
  color: props.labelColor,
  width: props.layout === 'horizontal' ? props.labelWidth : undefined,
  flex: props.layout === 'horizontal' ? `0 0 ${props.labelWidth}` : undefined
}))

const contentStyle = computed(() => ({
  color: props.contentColor
}))

const itemStyle = (item: DescriptionsItem) => {
  const span = Math.min(Math.max(item.span || 1, 1), columns.value)
  const widthPct = (span / columns.value) * 100
  return {
    width: `${widthPct}%`,
    flexBasis: `${widthPct}%`,
    maxWidth: `${widthPct}%`
  }
}

const onItemTap = (item: DescriptionsItem, index: number) => {
  emit('onClickItem', { item, index })
}
</script>

<style lang="scss" scoped>
.see-descriptions {
  box-sizing: border-box;
  width: 100%;
  background: var(--see-bg-color, #fff);

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16rpx;
    padding: 20rpx 24rpx 8rpx;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 600;
    color: var(--see-text-color, #303133);
  }

  &__extra {
    flex-shrink: 0;
  }

  &__body {
    display: flex;
    flex-wrap: wrap;
    box-sizing: border-box;
  }

  &__item {
    display: flex;
    box-sizing: border-box;
    padding: 16rpx 24rpx;
    min-width: 0;
  }

  &__label {
    box-sizing: border-box;
    font-size: 26rpx;
    line-height: 1.5;
    word-break: break-all;
  }

  &__content {
    flex: 1;
    min-width: 0;
    font-size: 26rpx;
    line-height: 1.5;
    word-break: break-all;
  }

  &--vertical {
    .see-descriptions__item {
      flex-direction: column;
      gap: 8rpx;
    }

    .see-descriptions__label {
      width: auto !important;
      flex: none !important;
    }
  }

  &--horizontal {
    .see-descriptions__item {
      flex-direction: row;
      align-items: flex-start;
      gap: 12rpx;
    }
  }

  &--small {
    .see-descriptions__title {
      font-size: 26rpx;
    }
    .see-descriptions__label,
    .see-descriptions__content {
      font-size: 24rpx;
    }
    .see-descriptions__item {
      padding: 12rpx 20rpx;
    }
  }

  &--large {
    .see-descriptions__title {
      font-size: 34rpx;
    }
    .see-descriptions__label,
    .see-descriptions__content {
      font-size: 28rpx;
    }
    .see-descriptions__item {
      padding: 20rpx 28rpx;
    }
  }

  &--bordered {
    border: 1px solid var(--see-border-four-color, #e4e7ed);
    border-radius: 12rpx;
    overflow: hidden;

    .see-descriptions__header {
      border-bottom: 1px solid var(--see-border-four-color, #e4e7ed);
      background: var(--see-fill-color-light, #f5f7fa);
    }

    .see-descriptions__item--bordered {
      border-right: 1px solid var(--see-border-four-color, #e4e7ed);
      border-bottom: 1px solid var(--see-border-four-color, #e4e7ed);
    }

    .see-descriptions__label {
      background: var(--see-fill-color-lighter, #fafafa);
      padding: 4rpx 8rpx;
      margin: -4rpx 0;
      border-radius: 6rpx;
    }
  }
}
</style>
