<template>
  <view class="see-breadcrumb" :class="rootClass" role="navigation" :aria-label="ariaLabel">
    <template v-for="(node, i) in displayNodes" :key="node.key">
      <text v-if="i > 0" class="see-breadcrumb__separator" aria-hidden="true">
        <slot name="separator">{{ separator }}</slot>
      </text>
      <view v-if="node.kind === 'ellipsis'" class="see-breadcrumb__item see-breadcrumb__item--ellipsis">
        <text class="see-breadcrumb__text">…</text>
      </view>
      <view
        v-else
        class="see-breadcrumb__item"
        :class="{
          'see-breadcrumb__item--link': node.clickable,
          'see-breadcrumb__item--disabled': node.item.disabled,
          'see-breadcrumb__item--current': node.isLast
        }"
        :role="node.clickable ? 'link' : 'text'"
        :aria-current="node.isLast ? 'page' : undefined"
        @tap="handleClick(node)"
      >
        <slot name="item" :item="node.item" :index="node.index" :is-last="node.isLast">
          <text class="see-breadcrumb__text">{{ node.item.text }}</text>
        </slot>
      </view>
    </template>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeBreadcrumb 面包屑
 * @description 页面路径面包屑：站内 to / 外链 href、分隔符、中间折叠
 * @tutorial https://www.seeuui.cn/components/breadcrumb/
 */
import { computed } from 'vue'
import type { BreadcrumbItem, SeeBreadcrumbProps, SeeBreadcrumbEmits } from './type'

defineOptions({ name: 'SeeBreadcrumb' })

const props = withDefaults(defineProps<SeeBreadcrumbProps>(), {
  items: () => [],
  separator: '/',
  maxCount: 0,
  size: 'default',
  isReplace: false,
  ariaLabel: '面包屑导航'
})

const emit = defineEmits<SeeBreadcrumbEmits>()

type DisplayNode =
  | {
      kind: 'item'
      key: string
      item: BreadcrumbItem
      index: number
      isLast: boolean
      clickable: boolean
    }
  | { kind: 'ellipsis'; key: string }

const isItemClickable = (item: BreadcrumbItem, isLast: boolean) => {
  if (item.disabled) return false
  if (item.to || item.href) return true
  return !isLast
}

const collapsedItems = computed(() => {
  const list = props.items || []
  const max = props.maxCount
  if (!max || max < 3 || list.length <= max) {
    return list.map((item, index) => ({ type: 'item' as const, item, index }))
  }
  const tailCount = Math.max(1, max - 2)
  const head = { type: 'item' as const, item: list[0], index: 0 }
  const ellipsis = { type: 'ellipsis' as const }
  const start = list.length - tailCount
  const tail = list.slice(start).map((item, i) => ({
    type: 'item' as const,
    item,
    index: start + i
  }))
  return [head, ellipsis, ...tail]
})

const displayNodes = computed<DisplayNode[]>(() => {
  const raw = collapsedItems.value
  const lastIndex = (props.items || []).length - 1
  return raw.map((node, i) => {
    if (node.type === 'ellipsis') {
      return { kind: 'ellipsis' as const, key: 'ellipsis-' + i }
    }
    const isLast = node.index === lastIndex
    return {
      kind: 'item' as const,
      key: 'item-' + node.index,
      item: node.item,
      index: node.index,
      isLast,
      clickable: isItemClickable(node.item, isLast)
    }
  })
})

const rootClass = computed(() => ['see-breadcrumb--' + props.size])

const openHref = (href: string) => {
  // #ifdef H5
  if (typeof window !== 'undefined') {
    window.open(href, '_blank')
    return
  }
  // #endif
  uni.setClipboardData({ data: href })
}

const navigate = (item: BreadcrumbItem) => {
  if (item.href && !item.to) {
    openHref(item.href)
    return
  }
  if (!item.to) return
  const replace = item.replace ?? props.isReplace
  const api = replace ? uni.redirectTo : uni.navigateTo
  api({
    url: item.to,
    fail: () => {
      uni.switchTab({ url: item.to as string, fail: () => undefined })
    }
  })
}

const handleClick = (node: DisplayNode) => {
  if (node.kind !== 'item') return
  if (node.item.disabled) return
  if (!node.clickable && node.isLast) return
  emit('onClick', { item: node.item, index: node.index })
  if (node.item.to || node.item.href) {
    navigate(node.item)
  }
}
</script>

<style lang="scss" scoped>
.see-breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  max-width: 100%;
}
.see-breadcrumb__item {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
}
.see-breadcrumb__text {
  color: var(--see-tips-color, #909399);
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 280rpx;
}
.see-breadcrumb__item--link .see-breadcrumb__text {
  color: var(--see-text-color, #303133);
}
.see-breadcrumb__item--link:active .see-breadcrumb__text {
  opacity: 0.7;
}
.see-breadcrumb__item--current .see-breadcrumb__text {
  color: var(--see-text-color, #303133);
  font-weight: 600;
}
.see-breadcrumb__item--disabled .see-breadcrumb__text {
  color: var(--see-disabled-color, #c0c4cc);
}
.see-breadcrumb__separator {
  margin: 0 12rpx;
  color: var(--see-tips-color, #909399);
}
.see-breadcrumb--small .see-breadcrumb__text,
.see-breadcrumb--small .see-breadcrumb__separator {
  font-size: 22rpx;
}
.see-breadcrumb--default .see-breadcrumb__text,
.see-breadcrumb--default .see-breadcrumb__separator {
  font-size: 26rpx;
}
.see-breadcrumb--large .see-breadcrumb__text,
.see-breadcrumb--large .see-breadcrumb__separator {
  font-size: 30rpx;
}
</style>
