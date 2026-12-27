<template>
  <view class="see-index-list" role="region" :aria-label="ariaLabel || '索引列表'" :style="listStyle">
    <!-- 搜索框 -->
    <view v-if="isShowSearch" class="see-index-list__search">
      <input
        class="see-index-list__search-input"
        type="text"
        :placeholder="t('search')"
        :aria-label="t('search')"
        :value="searchQuery"
        @input="handleSearch"
      />
    </view>

    <!-- 默认：全量分组渲染（保持 sticky + scroll-into-view） -->
    <scroll-view v-if="!isVirtual" class="see-index-list__scroll" scroll-y :scroll-into-view="scrollIntoView" scroll-with-animation>
      <view
        v-for="group in filteredGroups"
        :id="'group-' + group[0]"
        :key="group[0]"
        class="see-index-list__group"
        role="group"
        :aria-label="String(group[0])"
      >
        <view class="see-index-list__header" :class="{ 'see-index-list__header--sticky': isStickyHeader }" :style="stickyHeaderStyle">
          <text class="see-index-list__header-text">{{ group[0] }}</text>
        </view>
        <view
          v-for="(item, itemIdx) in group[1]"
          :key="item.name + itemIdx"
          class="see-index-list__item"
          role="button"
          :aria-label="item.name"
          @tap="handleSelect(item)"
        >
          <text class="see-index-list__item-name">{{ item.name }}</text>
        </view>
      </view>
      <view v-if="filteredGroups.length === 0" class="see-index-list__empty" role="status" aria-live="polite">
        <text class="see-index-list__empty-text">{{ t('noData') }}</text>
      </view>
    </scroll-view>

    <!-- 可选虚拟窗口：默认关闭；吸顶改为浮动标题，索引导航改 scrollTop -->
    <view v-else class="see-index-list__scroll-wrap">
      <view
        v-if="isStickyHeader && virtualWindow.sticky"
        class="see-index-list__header see-index-list__header--sticky see-index-list__header--virtual-float"
        :style="stickyHeaderStyle"
      >
        <text class="see-index-list__header-text">{{ virtualWindow.sticky }}</text>
      </view>
      <scroll-view class="see-index-list__scroll" scroll-y :scroll-top="virtualScrollTop" scroll-with-animation @scroll="handleVirtualScroll">
        <view v-if="filteredGroups.length === 0" class="see-index-list__empty" role="status" aria-live="polite">
          <text class="see-index-list__empty-text">{{ t('noData') }}</text>
        </view>
        <view v-else class="see-index-list__virtual-track" :style="virtualWindow.trackStyle">
          <template v-for="row in virtualWindow.rows" :key="row.key">
            <view v-if="row.kind === 'header'" class="see-index-list__header" role="group" :aria-label="row.index" :style="row.heightStyle">
              <text class="see-index-list__header-text">{{ row.index }}</text>
            </view>
            <view
              v-else
              class="see-index-list__item"
              role="button"
              :aria-label="row.item.name"
              :style="row.heightStyle"
              @tap="handleSelect(row.item)"
            >
              <text class="see-index-list__item-name">{{ row.item.name }}</text>
            </view>
          </template>
        </view>
      </scroll-view>
    </view>

    <!-- 右侧索引导航条 -->
    <view
      class="see-index-list__nav"
      role="navigation"
      :aria-label="ariaNavLabel || '索引导航'"
      @touchstart="handleNavTouchStart"
      @touchmove.stop.prevent="handleNavTouchMove"
      @touchend="handleNavTouchEnd"
    >
      <view
        v-for="index in navIndexList"
        :key="index"
        class="see-index-list__nav-item"
        :class="{ 'see-index-list__nav-item--active': currentIndex === index }"
        role="button"
        :aria-label="String(index)"
        :aria-current="currentIndex === index ? 'true' : undefined"
        :data-index="index"
      >
        <text class="see-index-list__nav-text">{{ index }}</text>
      </view>
    </view>

    <view v-if="showBubble" class="see-index-list__bubble" aria-live="assertive" aria-atomic="true">
      <text class="see-index-list__bubble-text">{{ currentIndex }}</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch, getCurrentInstance, onMounted, nextTick, onBeforeUnmount } from 'vue'
import { useI18n } from '../../locale'
import type { IndexListItem, SeeIndexListProps, SeeIndexListEmits } from './type'
import { createScopedSelectorQuery } from '../../utils/shared/selectorQuery'

defineOptions({ name: 'SeeIndexList' })

const { t } = useI18n()

/** ---------- props ---------- */
const props = withDefaults(defineProps<SeeIndexListProps>(), {
  data: () => [],
  indexList: () => [],
  indexKey: 'index',
  isPinyin: false,
  isShowSearch: false,
  isStickyHeader: true,
  stickyOffsetTop: 0,
  height: '100%',
  isVirtual: false,
  ariaLabel: '',
  ariaNavLabel: ''
})

/** ---------- emits ---------- */
const emit = defineEmits<SeeIndexListEmits>()

/** 约等于 56rpx / 88rpx @375 宽，仅虚拟路径用 */
const VIRTUAL_HEADER_PX = 28
const VIRTUAL_ITEM_PX = 44
const VIRTUAL_BUFFER = 6
const VIRTUAL_VIEWPORT_FALLBACK = 600

const rowStyle = (px: number) => ({ height: px + 'px', minHeight: px + 'px' })
const headerStyle = rowStyle(VIRTUAL_HEADER_PX)
const itemStyle = rowStyle(VIRTUAL_ITEM_PX)
type VirtualRow = { key: string; heightStyle: typeof itemStyle } & ({ kind: 'header'; index: string } | { kind: 'item'; item: IndexListItem })

/** ---------- state ---------- */
const searchQuery = ref('')
const currentIndex = ref('')
const scrollIntoView = ref('')
const showBubble = ref(false)
let bubbleTimer: ReturnType<typeof setTimeout> | null = null
const instance = getCurrentInstance()

const virtualScrollOffset = ref(0)
const virtualScrollTop = ref(0)

let navTop = 0
let navItemHeight = 0
let navItemList: string[] = []
let throttleTimer: ReturnType<typeof setTimeout> | null = null
let pendingClientY = 0

/** ---------- computed ---------- */
const listStyle = computed(() => {
  const height = typeof props.height === 'number' ? `${props.height}px` : props.height
  return { height }
})

const stickyHeaderStyle = computed(() => {
  if (!props.isStickyHeader) return undefined
  const top = Number(props.stickyOffsetTop) || 0
  return { top: `${top}px` }
})

const viewportPx = computed(() => {
  if (typeof props.height === 'number') return props.height
  if (typeof props.height === 'string' && props.height.endsWith('px')) {
    const n = parseFloat(props.height)
    return Number.isFinite(n) && n > 0 ? n : VIRTUAL_VIEWPORT_FALLBACK
  }
  return VIRTUAL_VIEWPORT_FALLBACK
})

const groupedData = computed(() => {
  const groups: Record<string, IndexListItem[]> = Object.create(null)

  props.data.forEach((item) => {
    const idx = (item as any)[props.indexKey] || '#'
    if (!groups[idx]) groups[idx] = []
    groups[idx].push(item)
  })

  return Object.entries(groups).sort(([a], [b]) => {
    if (a === '#') return 1
    if (b === '#') return -1
    return a.localeCompare(b)
  })
})

const filteredGroups = computed(() => {
  if (!searchQuery.value) return groupedData.value

  const query = searchQuery.value.toLowerCase()
  return groupedData.value
    .map(([key, items]) => [key, items.filter((item) => item.name.toLowerCase().includes(query))])
    .filter(([_, items]) => (items as IndexListItem[]).length > 0) as [string, IndexListItem[]][]
})

const navIndexList = computed(() => {
  if (props.indexList.length > 0) return props.indexList
  return groupedData.value.map(([key]) => key)
})

// 只为每个分组记录一次起点。非搜索状态下，屏外条目的姓名不参与布局。
const sectionLayout = computed(() => {
  let height = 0
  const offsets = new Map<string, number>()
  const groups = filteredGroups.value.map(([index, items]) => {
    const top = height
    offsets.set(index, top)
    height += VIRTUAL_HEADER_PX + items.length * VIRTUAL_ITEM_PX
    return { index, items, top }
  })
  return { groups, offsets, height }
})

const virtualWindow = computed(() => {
  const { groups, height } = sectionLayout.value
  const rows: VirtualRow[] = []
  if (!groups.length) return { rows, sticky: '', trackStyle: {} }

  // 二分定位当前分组。组内第 0 行是标题，第 1 行开始是等高条目。
  const scroll = virtualScrollOffset.value
  let group = 0
  let high = groups.length - 1
  while (group < high) {
    const mid = Math.ceil((group + high) / 2)
    if (groups[mid]!.top <= scroll) group = mid
    else high = mid - 1
  }
  const current = groups[group]!
  const inside = scroll - current.top - VIRTUAL_HEADER_PX
  let row = inside >= 0 ? Math.min(current.items.length, 1 + Math.floor(inside / VIRTUAL_ITEM_PX)) : 0

  // 向前补足缓冲，跨越组边界时仍以实际行高计算偏移。
  for (let i = 0; i < VIRTUAL_BUFFER && (row > 0 || group > 0); i++) {
    if (row > 0) row--
    else {
      group--
      row = groups[group]!.items.length
    }
  }
  const padding = groups[group]!.top + (row ? VIRTUAL_HEADER_PX + (row - 1) * VIRTUAL_ITEM_PX : 0)
  const bottom = scroll + viewportPx.value
  let y = padding
  let extra = VIRTUAL_BUFFER
  while (group < groups.length && (y < bottom || extra > 0)) {
    if (!(y < bottom)) extra--
    const { index, items } = groups[group]!
    if (row === 0) {
      rows.push({ kind: 'header', key: 'h-' + index, index, heightStyle: headerStyle })
      y += VIRTUAL_HEADER_PX
    } else {
      // 虚拟行按分组和位置复用。姓名只由模板读取，改名不会重建窗口或替换按钮。
      rows.push({ kind: 'item', key: `i-${index}-${row}`, item: items[row - 1]!, heightStyle: itemStyle })
      y += VIRTUAL_ITEM_PX
    }
    row++
    if (row > items.length) {
      group++
      row = 0
    }
  }
  return { rows, sticky: current.index, trackStyle: { paddingTop: padding + 'px', minHeight: height + 'px' } }
})

/** ---------- methods ---------- */
const handleSearch = (e: any) => {
  searchQuery.value = e.detail?.value || e.target?.value || ''
}

const handleSelect = (item: IndexListItem) => {
  emit('onSelect', item)
}

const handleVirtualScroll = (e: { detail?: { scrollTop?: number } }) => {
  const top = e?.detail?.scrollTop
  if (typeof top === 'number') virtualScrollOffset.value = top
}

const jumpToIndex = (index: string) => {
  if (props.isVirtual) {
    const offset = sectionLayout.value.offsets.get(index) ?? 0
    // 同值不触发 scroll-top 时，微扰一次强制跳转
    virtualScrollTop.value = offset === virtualScrollTop.value ? offset + 0.01 : offset
    nextTick(() => {
      virtualScrollTop.value = offset
      virtualScrollOffset.value = offset
    })
    return
  }
  scrollIntoView.value = `group-${index}`
}

const measureNav = () => {
  if (!instance) return
  nextTick(() => {
    const query = createScopedSelectorQuery(instance)
    query.select('.see-index-list__nav').boundingClientRect()
    query.selectAll('.see-index-list__nav-item').boundingClientRect()
    query.exec((res) => {
      const navRect = res[0] as { top: number; height: number } | null
      const itemRects = res[1] as Array<{ top: number; height: number }> | null
      if (navRect) navTop = navRect.top
      if (Array.isArray(itemRects) && itemRects.length > 0) {
        navItemHeight = itemRects[0].height
      }
      navItemList = navIndexList.value.slice()
    })
  })
}

const getTouchClientY = (e: any): number | null => {
  const touch = e.touches?.[0] || e.changedTouches?.[0]
  if (!touch) return null
  return touch.clientY ?? touch.pageY ?? 0
}

const handleNavTouchStart = (e: any) => {
  measureNav()
  const clientY = getTouchClientY(e)
  if (clientY !== null) updateIndexByClientY(clientY)
}

const handleNavTouchMove = (e: any) => {
  const clientY = getTouchClientY(e)
  if (clientY === null) return
  pendingClientY = clientY
  if (throttleTimer) return
  throttleTimer = setTimeout(() => {
    throttleTimer = null
    updateIndexByClientY(pendingClientY)
  }, 16)
}

const clearNavTimers = () => {
  if (throttleTimer) {
    clearTimeout(throttleTimer)
    throttleTimer = null
  }
  if (bubbleTimer) {
    clearTimeout(bubbleTimer)
    bubbleTimer = null
  }
}

const handleNavTouchEnd = () => {
  if (throttleTimer) {
    clearTimeout(throttleTimer)
    throttleTimer = null
  }
  if (bubbleTimer) clearTimeout(bubbleTimer)
  bubbleTimer = setTimeout(() => {
    bubbleTimer = null
    showBubble.value = false
  }, 500)
}

const updateIndexByClientY = (clientY: number) => {
  if (!navItemHeight || navItemList.length === 0) return
  const offsetY = clientY - navTop
  let i = Math.floor(offsetY / navItemHeight)
  if (i < 0) i = 0
  if (i >= navItemList.length) i = navItemList.length - 1
  const index = navItemList[i]
  if (index && index !== currentIndex.value) {
    currentIndex.value = index
    jumpToIndex(index)
    showBubble.value = true
    emit('onIndexChange', index)
  }
}

/** ---------- watch ---------- */
watch(
  () => props.data,
  () => {
    if (groupedData.value.length > 0 && !currentIndex.value) {
      currentIndex.value = groupedData.value[0][0]
    }
  },
  { immediate: true }
)

watch(navIndexList, () => measureNav())

onMounted(() => {
  measureNav()
})

onBeforeUnmount(() => {
  clearNavTimers()
})
</script>

<style lang="scss" scoped>
.see-index-list {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow: hidden;

  &__search {
    flex-shrink: 0;
    padding: 16rpx 24rpx;
    background: var(--see-bg-color);
  }

  &__search-input {
    height: var(--see-index-list-search-height, 72rpx);
    background: var(--see-info-light, #f2f3f5);
    border-radius: 36rpx;
    padding: 0 24rpx;
    font-size: 28rpx;
    color: var(--see-main-color);
  }

  &__scroll-wrap {
    position: relative;
    flex: 1;
    height: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }

  &__scroll {
    flex: 1;
    height: 0;
    min-height: 0;
  }

  &__virtual-track {
    box-sizing: border-box;
  }

  &__group {
    &:first-child .see-index-list__header {
      border-top: none;
    }
  }

  &__header {
    padding: 0 24rpx;
    height: var(--see-index-list-header-height, 56rpx);
    display: flex;
    align-items: center;
    background: var(--see-index-list-header-bg, var(--see-border-four-color));

    &--sticky {
      position: -webkit-sticky;
      position: sticky;
      top: 0;
      z-index: 2;
      background: var(--see-index-list-header-bg, var(--see-border-four-color));
    }

    &--virtual-float {
      position: absolute;
      left: 0;
      right: 0;
      z-index: 3;
      pointer-events: none;
    }
  }

  &__header-text {
    font-size: 26rpx;
    color: var(--see-tips-color);
    font-weight: 500;
  }

  &__item {
    display: flex;
    align-items: center;
    height: var(--see-index-list-item-height, 88rpx);
    padding: 0 24rpx;
    background: var(--see-bg-color);
    border-bottom: 1rpx solid var(--see-border-four-color);
  }

  &__item-name {
    font-size: 30rpx;
    color: var(--see-main-color);
  }

  &__empty {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 400rpx;
  }

  &__empty-text {
    font-size: 28rpx;
    color: var(--see-tips-color);
  }

  &__nav {
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 8rpx 0;
    z-index: 10;
  }

  &__nav-item {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--see-index-list-nav-width, 40rpx);
    height: 32rpx;

    &--active {
      .see-index-list__nav-text {
        color: var(--see-index-list-nav-color, var(--see-primary));
        font-weight: 600;
      }
    }
  }

  &__nav-text {
    font-size: var(--see-index-list-nav-font-size, 22rpx);
    color: var(--see-content-color);
  }

  &__bubble {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 96rpx;
    height: 96rpx;
    background: var(--see-overlay-bg, rgba(0, 0, 0, 0.6));
    border-radius: 12rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
    pointer-events: none;
  }

  &__bubble-text {
    font-size: 40rpx;
    color: #fff;
    font-weight: 600;
  }
}
</style>
