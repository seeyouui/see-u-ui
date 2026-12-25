<template>
  <view class="see-anchor" :class="rootClass" role="navigation" :aria-label="ariaLabel">
    <view v-if="isShowInk && direction === 'vertical'" class="see-anchor__ink" :style="inkStyle" />
    <view
      v-for="item in flatItems"
      :key="item.href"
      class="see-anchor__item"
      :class="{
        'see-anchor__item--active': normalizeHref(item.href) === activeHref,
        'see-anchor__item--child': item.level > 0
      }"
      role="link"
      :tabindex="0"
      :aria-current="normalizeHref(item.href) === activeHref ? 'true' : undefined"
      @tap="handleClick(item)"
      @keydown="handleKeydown(item, $event)"
    >
      <text class="see-anchor__title">{{ item.title }}</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeAnchor 锚点导航
 * @description 页面章节锚点：点击滚动、滚动高亮，支持受控 modelValue / scrollTop
 * @tutorial https://www.seeuui.cn/components/anchor/
 */
import { computed, ref, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { raf, cancelRaf, type RafHandle } from '../../utils/shared/raf'
// #ifndef H5
import { onPageScroll } from '@dcloudio/uni-app'
// #endif
import type { AnchorItem, SeeAnchorProps, SeeAnchorEmits, SeeAnchorExpose } from './type'

defineOptions({ name: 'SeeAnchor' })

const props = withDefaults(defineProps<SeeAnchorProps>(), {
  items: () => [],
  offsetTop: 0,
  modelValue: '',
  scrollTop: undefined,
  direction: 'vertical',
  isShowInk: true,
  ariaLabel: '页面锚点导航'
})

const emit = defineEmits<SeeAnchorEmits>()

type FlatItem = AnchorItem & { level: number }

const normalizeHref = (href: string) => {
  const s = (href || '').trim()
  return s.startsWith('#') ? s.slice(1) : s
}

const flatItems = computed<FlatItem[]>(() => {
  const out: FlatItem[] = []
  const walk = (list: AnchorItem[], level: number) => {
    for (const item of list || []) {
      out.push({ ...item, level, href: normalizeHref(item.href) })
      if (item.children?.length) walk(item.children, level + 1)
    }
  }
  walk(props.items || [], 0)
  return out
})

const internalActive = ref('')
const activeHref = computed(() => normalizeHref(props.modelValue) || internalActive.value)

const rootClass = computed(() => ['see-anchor--' + props.direction, { 'see-anchor--ink': props.isShowInk && props.direction === 'vertical' }])

const activeIndex = computed(() => flatItems.value.findIndex((it) => normalizeHref(it.href) === activeHref.value))

const inkStyle = computed(() => {
  const idx = activeIndex.value
  if (idx < 0) return { opacity: 0 }
  return {
    opacity: 1,
    transform: 'translateY(' + idx * 36 + 'px)'
  }
})

const setActive = (href: string) => {
  const id = normalizeHref(href)
  if (!id || id === activeHref.value) return
  internalActive.value = id
  emit('update:modelValue', id)
  emit('onChange', id)
}

const scrollTo = (href: string) => {
  const id = normalizeHref(href)
  if (!id) return
  setActive(id)
  // #ifdef H5
  if (typeof document !== 'undefined') {
    const el = document.getElementById(id)
    if (el) {
      const top = el.getBoundingClientRect().top + window.pageYOffset - (props.offsetTop || 0)
      window.scrollTo({ top, behavior: 'smooth' })
      return
    }
  }
  // #endif
  uni.pageScrollTo({
    selector: '#' + id,
    offset: -(props.offsetTop || 0),
    duration: 300,
    fail: () => {
      uni.pageScrollTo({ scrollTop: 0, duration: 300 })
    }
  })
}

const handleClick = (item: FlatItem) => {
  emit('onClick', { href: item.href, title: item.title })
  scrollTo(item.href)
}

const handleKeydown = (item: FlatItem, e: KeyboardEvent) => {
  // #ifdef H5
  if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
    e.preventDefault?.()
    handleClick(item)
  }
  // #endif
}

let isUnmounted = false
/** Monotonic id so a slow selector query never overrides a newer one (MP / App). */
let measureSeq = 0

const pickActiveByScroll = (scrollTop: number) => {
  const list = flatItems.value
  if (!list.length) return
  // #ifdef H5
  if (typeof document !== 'undefined') {
    let current = list[0].href
    for (const item of list) {
      const el = document.getElementById(item.href)
      if (!el) continue
      const top = el.getBoundingClientRect().top
      if (top - (props.offsetTop || 0) <= 8) current = item.href
    }
    setActive(current)
    return
  }
  // #endif
  // #ifndef H5
  // MP / App: targets live outside this component, so query them from the page scope.
  void scrollTop
  if (isUnmounted || typeof uni === 'undefined' || typeof uni.createSelectorQuery !== 'function') return
  const seq = ++measureSeq
  try {
    const query = uni.createSelectorQuery()
    for (const item of list) {
      query.select('#' + item.href).boundingClientRect()
    }
    query.exec((res: any) => {
      if (isUnmounted || seq !== measureSeq) return
      const rects: any[] = Array.isArray(res) ? res : [res]
      let current = ''
      for (let i = 0; i < list.length; i++) {
        const rect = rects[i]
        if (!rect || typeof rect.top !== 'number') continue
        if (!current) current = list[i].href
        if (rect.top - (props.offsetTop || 0) <= 8) current = list[i].href
      }
      if (current) setActive(current)
    })
  } catch {
    /* noop */
  }
  // #endif
}

/** Coalesce scroll-driven active picking to one frame (H5 window scroll + scrollTop). */
let scrollRaf: RafHandle = 0
let pendingScrollTop: number | null = null

const cancelScrollRaf = () => {
  if (scrollRaf) {
    cancelRaf(scrollRaf)
    scrollRaf = 0
  }
}

const flushPendingScroll = () => {
  scrollRaf = 0
  if (pendingScrollTop === null) return
  const top = pendingScrollTop
  pendingScrollTop = null
  pickActiveByScroll(top)
}

const schedulePickByScroll = (scrollTop: number) => {
  pendingScrollTop = scrollTop
  if (scrollRaf) return
  scrollRaf = raf(() => {
    flushPendingScroll()
  })
}

watch(
  () => props.scrollTop,
  (v) => {
    if (typeof v === 'number' && Number.isFinite(v)) schedulePickByScroll(v)
  }
)

let onScroll: (() => void) | null = null
onMounted(() => {
  if (flatItems.value.length && !props.modelValue) {
    internalActive.value = flatItems.value[0].href
  }
  // #ifdef H5
  if (typeof window !== 'undefined') {
    onScroll = () => schedulePickByScroll(window.pageYOffset || 0)
    window.addEventListener('scroll', onScroll, { passive: true })
    nextTick(() => onScroll && onScroll())
  }
  // #endif
  if (typeof props.scrollTop === 'number' && Number.isFinite(props.scrollTop)) {
    schedulePickByScroll(props.scrollTop)
  }
})

// #ifndef H5
// MP / App page scroll: follow the page without requiring the parent to pass scrollTop.
onPageScroll((e: { scrollTop: number }) => {
  if (isUnmounted) return
  schedulePickByScroll(e?.scrollTop || 0)
})
// #endif

onUnmounted(() => {
  isUnmounted = true
  measureSeq++
  pendingScrollTop = null
  cancelScrollRaf()
  // #ifdef H5
  if (onScroll && typeof window !== 'undefined') {
    window.removeEventListener('scroll', onScroll)
  }
  // #endif
})

defineExpose<SeeAnchorExpose>({ scrollTo })
</script>

<style lang="scss" scoped>
.see-anchor {
  position: relative;
  display: flex;
  max-width: 100%;
}
.see-anchor--vertical {
  flex-direction: column;
  padding-left: 16rpx;
}
.see-anchor--horizontal {
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8rpx 24rpx;
  align-items: center;
}
.see-anchor__ink {
  position: absolute;
  left: 0;
  top: 8rpx;
  width: 4rpx;
  height: 28rpx;
  border-radius: 4rpx;
  background: var(--see-primary, #3c9cff);
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}
.see-anchor__item {
  padding: 10rpx 12rpx;
  line-height: 1.4;
}
.see-anchor__item--child {
  padding-left: 28rpx;
}
.see-anchor__title {
  font-size: 26rpx;
  color: var(--see-tips-color, #909399);
}
.see-anchor__item--active .see-anchor__title {
  color: var(--see-primary, #3c9cff);
  font-weight: 600;
}
.see-anchor__item:active .see-anchor__title {
  opacity: 0.75;
}
</style>
