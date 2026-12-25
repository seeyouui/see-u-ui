<template>
  <view class="see-tabs" :class="tabsClass" :style="tabsStyle">
    <!-- 标签栏 -->
    <view class="see-tabs__nav" :class="navClass" role="tablist">
      <scroll-view
        v-if="isScrollable"
        class="see-tabs__scroll"
        scroll-x
        :scroll-into-view="scrollIntoView"
        scroll-with-animation
        @scroll="handleScroll"
      >
        <view class="see-tabs__nav-inner">
          <view
            v-for="pane in panes"
            :id="'tab-' + pane.name"
            :key="pane.name"
            class="see-tabs__tab"
            :class="{
              'see-tabs__tab--active': activeName === pane.name,
              'see-tabs__tab--disabled': pane.isDisabled,
              'see-tabs__tab--closable': pane.closable
            }"
            role="tab"
            :aria-selected="activeName === pane.name ? 'true' : 'false'"
            :aria-disabled="pane.isDisabled ? 'true' : 'false'"
            :aria-label="pane.title || undefined"
            :tabindex="tabIndex(pane)"
            @tap="handleTabClick(pane)"
            @keydown="handleTabKeydown($event, pane)"
          >
            <text class="see-tabs__tab-text" :style="{ color: activeName === pane.name ? activeColorVar : inactiveColorVar }">
              {{ pane.title }}
            </text>
            <view v-if="pane.badge !== undefined && pane.badge !== null" class="see-tabs__badge">
              <text class="see-tabs__badge-text">{{ pane.badge }}</text>
            </view>
            <view v-if="pane.dot" class="see-tabs__dot" />
            <text v-if="pane.closable" class="see-tabs__close" role="button" :aria-label="'关闭 ' + (pane.title || '')" @tap.stop="handleClose(pane)">
              ✕
            </text>
          </view>
        </view>
      </scroll-view>

      <view v-else class="see-tabs__nav-inner">
        <view
          v-for="pane in panes"
          :key="pane.name"
          class="see-tabs__tab"
          :class="{
            'see-tabs__tab--active': activeName === pane.name,
            'see-tabs__tab--disabled': pane.isDisabled,
            'see-tabs__tab--closable': pane.closable
          }"
          role="tab"
          :aria-selected="activeName === pane.name ? 'true' : 'false'"
          :aria-disabled="pane.isDisabled ? 'true' : 'false'"
          :aria-label="pane.title || undefined"
          :tabindex="tabIndex(pane)"
          @tap="handleTabClick(pane)"
          @keydown="handleTabKeydown($event, pane)"
        >
          <text class="see-tabs__tab-text" :style="{ color: activeName === pane.name ? activeColorVar : inactiveColorVar }">
            {{ pane.title }}
          </text>
          <view v-if="pane.badge !== undefined && pane.badge !== null" class="see-tabs__badge">
            <text class="see-tabs__badge-text">{{ pane.badge }}</text>
          </view>
          <view v-if="pane.dot" class="see-tabs__dot" />
          <text v-if="pane.closable" class="see-tabs__close" role="button" :aria-label="'关闭 ' + (pane.title || '')" @tap.stop="handleClose(pane)">
            ✕
          </text>
        </view>
      </view>

      <!-- 指示器 -->
      <view v-if="type === 'line'" class="see-tabs__indicator" :style="indicatorStyle" />
    </view>

    <!-- 内容区 -->
    <view class="see-tabs__content">
      <slot />
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, provide, watch, onMounted, onBeforeUnmount, nextTick, getCurrentInstance } from 'vue'
import { raf, cancelRaf, type RafHandle } from '../../utils/shared/raf'
import type { SeeTabsProps, SeeTabsEmits, SeeTabsExpose, SeeTabPaneProps, TabsContext } from './type'
import { createScopedSelectorQuery } from '../../utils/shared/selectorQuery'

defineOptions({ name: 'SeeTabs' })

/** ---------- props ---------- */
const props = withDefaults(defineProps<SeeTabsProps>(), {
  modelValue: '',
  type: 'line',
  isSwipeable: false,
  isSticky: false,
  stickyOffsetTop: 0,
  duration: 300,
  isScrollable: false,
  lineWidth: 40,
  lineHeight: 4,
  activeColor: '',
  inactiveColor: '',
  bgColor: '',
  isLazy: false,
  isCache: false,
  isShowBadge: true
})

/** ---------- emits ---------- */
const emit = defineEmits<SeeTabsEmits>()

/** ---------- state ---------- */
const activeName = ref(props.modelValue)
const panes = ref<SeeTabPaneProps[]>([])
const scrollIntoView = ref('')
// 每个 tab 在 nav-inner 内的真实 left / width，由 createSelectorQuery 测量
const tabRects = ref<Array<{ left: number; width: number }>>([])
// 可滚动模式下 scroll-view 的横向滚动偏移，用于修正指示器位置
const scrollLeft = ref(0)
/** Coalesce scrollLeft indicator corrections to one frame. */
let scrollRaf: RafHandle = 0
let pendingScrollLeft: number | null = null
/** 卸载标记：防止卸载后测量回调或滚动帧继续写状态 */
let isUnmounted = false
const instance = getCurrentInstance()

const measureTabs = () => {
  if (!instance || isUnmounted) return
  nextTick(() => {
    if (isUnmounted) return
    const query = createScopedSelectorQuery(instance)
    query.selectAll('.see-tabs__tab').boundingClientRect()
    query.select('.see-tabs__nav-inner').boundingClientRect()
    query.exec((res) => {
      if (isUnmounted || !res) return
      const rects = res[0] as Array<{ left: number; width: number } | null>
      const container = res[1] as { left: number } | null
      const containerLeft = container?.left || 0
      if (Array.isArray(rects)) {
        tabRects.value = rects.map((r) => ({
          left: (r?.left || 0) - containerLeft,
          width: r?.width || 0
        }))
      }
    })
  })
}

/** ---------- computed ---------- */
const tabsClass = computed(() => ({
  [`see-tabs--${props.type}`]: true,
  'see-tabs--scrollable': props.isScrollable
}))

const tabsStyle = computed(() => {
  const style: Record<string, string> = {}
  if (props.bgColor) {
    style.background = props.bgColor
  }
  return style
})

const navClass = computed(() => ({
  'see-tabs__nav--card': props.type === 'card',
  'see-tabs__nav--button': props.type === 'button'
}))

const activeColorVar = computed(() => props.activeColor || 'var(--see-tabs-active-color, var(--see-primary))')
const inactiveColorVar = computed(() => props.inactiveColor || 'var(--see-tabs-inactive-color, var(--see-tips-color))')

const indicatorStyle = computed(() => {
  const index = panes.value.findIndex((p) => p.name === activeName.value)
  if (index === -1) return { display: 'none' }
  const rect = tabRects.value[index]
  // 首次渲染时还没测量到，回退到按等宽估算（与旧实现一致，避免闪烁）
  if (!rect || rect.width === 0) {
    return {
      width: `${props.lineWidth}px`,
      height: `${props.lineHeight}px`,
      transform: `translateX(${index * 100}%)`,
      transition: `transform ${props.duration}ms ease`,
      opacity: '0'
    }
  }
  // 让指示器以 lineWidth 居中显示在每个 tab 下方
  // 指示器挂在 scroll-view 外，tabRects 相对随滚动的 nav-inner 测量，
  // 需扣除 scroll-view 的横向滚动偏移，避免横向滚动后下划线错位
  const left = rect.left + (rect.width - props.lineWidth) / 2 - scrollLeft.value
  return {
    width: `${props.lineWidth}px`,
    height: `${props.lineHeight}px`,
    transform: `translateX(${left}px)`,
    transition: `transform ${props.duration}ms ease`,
    opacity: '1'
  }
})

/** ---------- provide/inject ---------- */
const registerPane = (pane: SeeTabPaneProps) => {
  if (!panes.value.find((p) => p.name === pane.name)) {
    panes.value.push(pane)
  }
}

const unregisterPane = (name: string | number) => {
  panes.value = panes.value.filter((p) => p.name !== name)
}

const updatePane = (pane: SeeTabPaneProps) => {
  const index = panes.value.findIndex((p) => p.name === pane.name)
  if (index === -1) {
    panes.value.push(pane)
    return
  }
  panes.value[index] = pane
}

// 用 computed 保持响应式，避免父组件改 isLazy/isCache 后子组件感知不到
const isLazyRef = computed(() => props.isLazy)
const isCacheRef = computed(() => props.isCache)

provide<TabsContext>('see-tabs', {
  activeName,
  registerPane,
  unregisterPane,
  updatePane,
  isLazy: isLazyRef,
  isCache: isCacheRef
})

/** ---------- methods ---------- */
const handleTabClick = (pane: SeeTabPaneProps) => {
  if (pane.isDisabled) return
  emit('onClick', pane.name, pane.title || '')

  if (pane.name !== activeName.value) {
    activeName.value = pane.name
    emit('update:modelValue', pane.name)
    emit('onChange', pane.name, pane.title || '')
  }

  if (props.isScrollable) {
    scrollIntoView.value = `tab-${pane.name}`
  }
}

const handleClose = (pane: SeeTabPaneProps) => {
  emit('onClose', pane.name)
}

// 记录 scroll-view 横向滚动偏移，供指示器修正 translateX
const cancelScrollRaf = () => {
  if (scrollRaf) {
    cancelRaf(scrollRaf)
    scrollRaf = 0
  }
}

const flushPendingScroll = () => {
  scrollRaf = 0
  if (isUnmounted || pendingScrollLeft === null) {
    pendingScrollLeft = null
    return
  }
  scrollLeft.value = pendingScrollLeft
  pendingScrollLeft = null
}

const handleScroll = (e: { detail: { scrollLeft: number } }) => {
  pendingScrollLeft = e.detail?.scrollLeft || 0
  if (scrollRaf) return
  scrollRaf = raf(() => {
    flushPendingScroll()
  })
}

const switchTo = (name: string | number) => {
  const pane = panes.value.find((p) => p.name === name)
  if (pane && !pane.isDisabled) {
    activeName.value = name
    emit('update:modelValue', name)
    emit('onChange', name, pane.title || '')
  }
}

const addTab = (tab: SeeTabPaneProps) => {
  registerPane(tab)
}

const removeTab = (name: string | number) => {
  const removedIndex = panes.value.findIndex((p) => p.name === name)
  unregisterPane(name)
  if (activeName.value !== name || panes.value.length === 0) return
  // 优先选择被移除标签之后（否则之前）最近的可用标签，跳过禁用项
  const after = panes.value.slice(Math.max(removedIndex, 0)).find((p) => !p.isDisabled)
  const before = [...panes.value.slice(0, Math.max(removedIndex, 0))].reverse().find((p) => !p.isDisabled)
  const next = after || before
  if (next) switchTo(next.name)
}

/** ---------- 键盘操作（H5） ---------- */
/** 当前可用于 roving tabindex 的标签：激活项可用时为激活项，否则为第一个可用项 */
const focusableName = computed(() => {
  const active = panes.value.find((p) => p.name === activeName.value)
  if (active && !active.isDisabled) return active.name
  return panes.value.find((p) => !p.isDisabled)?.name
})

const tabIndex = (pane: SeeTabPaneProps) => {
  if (pane.isDisabled) return -1
  return pane.name === focusableName.value ? 0 : -1
}

const handleTabKeydown = (e: KeyboardEvent, pane: SeeTabPaneProps) => {
  // #ifdef H5
  if (isUnmounted) return
  const enabled = panes.value.filter((p) => !p.isDisabled)
  if (enabled.length === 0) return
  const current = enabled.findIndex((p) => p.name === pane.name)
  if (current === -1) return
  let target: SeeTabPaneProps | undefined
  switch (e.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      target = enabled[(current + 1) % enabled.length]
      break
    case 'ArrowLeft':
    case 'ArrowUp':
      target = enabled[(current - 1 + enabled.length) % enabled.length]
      break
    case 'Home':
      target = enabled[0]
      break
    case 'End':
      target = enabled[enabled.length - 1]
      break
    case 'Enter':
    case ' ':
    case 'Spacebar':
      e.preventDefault?.()
      handleTabClick(pane)
      return
    default:
      return
  }
  e.preventDefault?.()
  if (!target) return
  handleTabClick(target)
  const name = target.name
  nextTick(() => {
    if (isUnmounted || !instance || !instance.proxy) return
    const root = instance.proxy.$el as HTMLElement | undefined
    const tabs = root && root.querySelectorAll ? root.querySelectorAll('.see-tabs__tab') : null
    if (!tabs) return
    const index = panes.value.findIndex((p) => p.name === name)
    const el = tabs[index] as HTMLElement | undefined
    if (el && el.focus) el.focus()
  })
  // #endif
}

const scrollToTab = (name: string | number) => {
  scrollIntoView.value = `tab-${name}`
}

/** ---------- watch ---------- */
watch(
  () => props.modelValue,
  (val) => {
    activeName.value = val
  }
)

// panes 数量变化、activeName 变化时重新测量 tab 位置
watch(
  () => panes.value.length,
  () => measureTabs()
)
watch(activeName, () => measureTabs())

onMounted(() => {
  measureTabs()
})

onBeforeUnmount(() => {
  isUnmounted = true
  cancelScrollRaf()
  pendingScrollLeft = null
})

/** ---------- expose ---------- */
defineExpose<SeeTabsExpose>({
  switchTo,
  addTab,
  removeTab,
  scrollToTab
})
</script>

<style lang="scss" scoped>
.see-tabs {
  width: 100%;
  background: var(--see-tabs-bg, var(--see-bg-color));

  &__nav {
    position: relative;
    border-bottom: 1px solid var(--see-tabs-border-color, var(--see-border-four-color));

    &--card {
      border-bottom: none;
      border: 1px solid var(--see-tabs-border-color, var(--see-border-four-color));
      border-radius: 8rpx;
      margin: 16rpx;
      overflow: hidden;
    }

    &--button {
      border-bottom: none;
      background: var(--see-info-light, #f2f3f5);
      margin: 16rpx;
      border-radius: 8rpx;
      padding: 4rpx;
    }
  }

  &__scroll {
    white-space: nowrap;
  }

  &__nav-inner {
    display: flex;
    align-items: center;
  }

  &__tab {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    height: var(--see-tabs-height, 88rpx);
    padding: 0 24rpx;
    box-sizing: border-box;
    position: relative;
    white-space: nowrap;

    &--active {
      font-weight: 600;
    }

    &--disabled {
      opacity: 0.5;
      pointer-events: none;
    }

    &--closable {
      padding-right: 48rpx;
    }
  }

  &__tab-text {
    font-size: 30rpx;
    line-height: 1;
  }

  &__badge {
    position: absolute;
    top: 8rpx;
    right: 8rpx;
    min-width: 28rpx;
    height: 28rpx;
    padding: 0 6rpx;
    background: var(--see-error, #ff6b6b);
    border-radius: 14rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
  }

  &__badge-text {
    font-size: 16rpx;
    color: var(--see-dark-text, #ffffff);
    line-height: 1;
  }

  &__dot {
    position: absolute;
    top: 12rpx;
    right: 12rpx;
    width: 12rpx;
    height: 12rpx;
    background: var(--see-error, #ff6b6b);
    border-radius: 50%;
  }

  &__close {
    position: absolute;
    right: 8rpx;
    top: 50%;
    transform: translateY(-50%);
    font-size: 24rpx;
    color: var(--see-tips-color);
    padding: 8rpx;
  }

  &__indicator {
    position: absolute;
    bottom: 0;
    left: 0;
    background: var(--see-tabs-line-color, var(--see-primary));
    border-radius: 2rpx;
  }

  &__content {
    position: relative;
  }
}
</style>
