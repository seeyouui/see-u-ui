<template>
  <view class="see-affix__placeholder" :style="placeholderStyle">
    <view :class="['see-affix', { 'see-affix--fixed': isFixed, 'see-affix--bottom': isBottomMode && isFixed }]" :style="affixStyle">
      <slot />
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeAffix 固钉
 * @description 将元素固钉在视口顶部或底部；支持容器边界与 scroll-view 联动（check / scrollTop）
 * @tutorial https://www.seeuui.cn/components/affix/
 * @property {Number} offsetTop 吸顶偏移(px)
 * @property {Number} offsetBottom 吸底偏移(px)，传入后进入吸底模式
 * @property {Number} zIndex z-index
 * @property {Boolean} isEnabled 是否开启
 * @property {String} container 容器选择器
 * @property {Number} scrollTop 受控滚动位置（scroll-view 联动）
 * @event {Function} onScroll 滚动时触发 { isFixed, scrollTop }
 * @event {Function} onChange 固钉状态变化
 */
import { ref, computed, onMounted, onUnmounted, getCurrentInstance, watch } from 'vue'
// #ifndef H5
import { onPageScroll } from '@dcloudio/uni-app'
// #endif
import { raf, cancelRaf, type RafHandle } from '../../utils/shared/raf'
import { createScopedSelectorQuery } from '../../utils/shared/selectorQuery'
import type { SeeAffixEmits, SeeAffixExpose, SeeAffixProps } from './type'

defineOptions({ name: 'SeeAffix' })

const props = withDefaults(defineProps<SeeAffixProps>(), {
  offsetTop: 0,
  offsetBottom: undefined,
  zIndex: 99,
  isEnabled: true,
  container: '',
  scrollTop: undefined
})

const emit = defineEmits<SeeAffixEmits>()

const instance = getCurrentInstance()

const isFixed = ref(false)
const scrollTopState = ref(0)
const contentHeight = ref(0)
const fixedLeft = ref(0)
const fixedWidth = ref(0)
const fixedTop = ref(0)
const fixedBottom = ref(0)
let ticking = false
let scrollRaf: RafHandle = 0
/** 卸载标记：H5 与小程序统一忽略卸载后的帧回调与测量回调 */
let disposed = false
/** 测量期间又有滚动到达时，记录最新位置并在本次测量结束后补测 */
let recheck = false
let recheckPos: number | undefined

const isBottomMode = computed(() => props.offsetBottom !== undefined && props.offsetBottom !== null)

const affixStyle = computed(() => {
  if (!isFixed.value) return {}

  if (isBottomMode.value) {
    return {
      position: 'fixed' as const,
      bottom: `${fixedBottom.value}px`,
      top: 'auto',
      left: fixedWidth.value > 0 ? `${fixedLeft.value}px` : 0,
      width: fixedWidth.value > 0 ? `${fixedWidth.value}px` : undefined,
      right: fixedWidth.value > 0 ? 'auto' : 0,
      zIndex: props.zIndex
    }
  }

  return {
    position: 'fixed' as const,
    top: `${fixedTop.value}px`,
    bottom: 'auto',
    left: fixedWidth.value > 0 ? `${fixedLeft.value}px` : 0,
    width: fixedWidth.value > 0 ? `${fixedWidth.value}px` : undefined,
    right: fixedWidth.value > 0 ? 'auto' : 0,
    zIndex: props.zIndex
  }
})

const placeholderStyle = computed(() => {
  if (!isFixed.value || contentHeight.value === 0) return {}
  return { height: `${contentHeight.value}px` }
})

type Rect = { top: number; bottom: number; left: number; width: number; height: number }

function getViewportHeight(): number {
  // #ifdef H5
  if (typeof window !== 'undefined' && window.innerHeight) {
    return window.innerHeight
  }
  // #endif
  try {
    const info = uni.getSystemInfoSync()
    return info.windowHeight || info.screenHeight || 667
  } catch {
    return 667
  }
}

function applyFixedState(nextFixed: boolean, nextTop: number, nextBottom: number, placeholder: Rect, scrollPos: number) {
  fixedTop.value = nextTop
  fixedBottom.value = nextBottom
  fixedLeft.value = placeholder.left
  fixedWidth.value = placeholder.width
  scrollTopState.value = scrollPos
  if (nextFixed !== isFixed.value) {
    isFixed.value = nextFixed
    emit('onChange', isFixed.value)
    emit('onScroll', { isFixed: isFixed.value, scrollTop: scrollTopState.value })
  } else {
    emit('onScroll', { isFixed: isFixed.value, scrollTop: scrollTopState.value })
  }
}

function readExecRects(callback: (rects: { placeholder?: Rect; content?: Rect; container?: Rect }) => void) {
  const scoped = createScopedSelectorQuery(instance)
  scoped.select('.see-affix__placeholder').boundingClientRect()
  scoped.select('.see-affix').boundingClientRect()

  if (props.container) {
    const pageQuery = uni.createSelectorQuery()
    pageQuery.select(props.container).boundingClientRect()
    pageQuery.exec((pageRes: Array<Rect | null> | null) => {
      scoped.exec((res: Array<Rect | null> | null) => {
        callback({
          placeholder: (res && res[0]) || undefined,
          content: (res && res[1]) || undefined,
          container: (pageRes && pageRes[0]) || undefined
        })
      })
    })
    return
  }

  scoped.exec((res: Array<Rect | null> | null) => {
    callback({
      placeholder: (res && res[0]) || undefined,
      content: (res && res[1]) || undefined
    })
  })
}

const handleScroll = (scrollPos?: number) => {
  if (disposed || !props.isEnabled) return
  if (ticking) {
    recheck = true
    recheckPos = scrollPos
    return
  }
  ticking = true
  scrollRaf = raf(() => {
    scrollRaf = 0
    if (disposed) {
      ticking = false
      return
    }
    readExecRects(({ placeholder, content, container }) => {
      if (disposed) {
        ticking = false
        return
      }
      if (!placeholder) {
        ticking = false
        flushRecheck()
        return
      }
      if (!isFixed.value && content && content.height) {
        contentHeight.value = content.height
      }
      const height = contentHeight.value || content?.height || placeholder.height || 0
      const pos = typeof scrollPos === 'number' ? scrollPos : Math.max(0, isBottomMode.value ? placeholder.top : -placeholder.top + props.offsetTop)

      let nextFixed: boolean
      let nextTop = props.offsetTop
      let nextBottom = props.offsetBottom ?? 0

      if (isBottomMode.value) {
        const viewportHeight = getViewportHeight()
        const threshold = viewportHeight - (props.offsetBottom ?? 0)
        nextFixed = placeholder.bottom > threshold
        nextBottom = props.offsetBottom ?? 0

        if (nextFixed && container && height > 0) {
          const minBottom = viewportHeight - container.top - height
          if (nextBottom > minBottom) {
            nextBottom = minBottom
            nextFixed = container.top < viewportHeight
          }
        }
      } else {
        const offset = props.offsetTop
        nextFixed = placeholder.top <= offset
        nextTop = offset

        if (nextFixed && container && height > 0) {
          const maxTop = container.bottom - height
          if (maxTop < offset) {
            nextTop = maxTop
            nextFixed = container.bottom > 0
          }
        }
      }

      if (!props.isEnabled) nextFixed = false

      applyFixedState(nextFixed, nextTop, nextBottom, placeholder, pos)
      ticking = false
      flushRecheck()
    })
  })
}

function flushRecheck() {
  if (!recheck || disposed) {
    recheck = false
    return
  }
  recheck = false
  const pos = recheckPos
  recheckPos = undefined
  handleScroll(pos)
}

const check: SeeAffixExpose['check'] = (scrollTop) => {
  handleScroll(scrollTop)
}

// #ifdef H5
const handleH5Scroll = () => handleScroll()
// #endif

// #ifndef H5
onPageScroll((e: { scrollTop: number }) => {
  if (disposed) return
  handleScroll(e.scrollTop)
})
// #endif

watch(
  () => props.scrollTop,
  (val) => {
    if (typeof val === 'number' && !Number.isNaN(val)) {
      handleScroll(val)
    }
  }
)

watch(
  () => props.isEnabled,
  (enabled) => {
    if (!enabled) {
      recheck = false
      if (isFixed.value) {
        // 关闭固钉时同步通知状态变化，避免外部仍认为处于固钉状态
        isFixed.value = false
        emit('onChange', false)
        emit('onScroll', { isFixed: false, scrollTop: scrollTopState.value })
      }
    } else {
      handleScroll(typeof props.scrollTop === 'number' ? props.scrollTop : undefined)
    }
  }
)

// offsetTop / offsetBottom / container 变化后重新测量，避免 fixed 位置或容器边界停留在旧值
watch(
  () => [props.offsetTop, props.offsetBottom, props.container] as const,
  () => {
    if (props.isEnabled) handleScroll(typeof props.scrollTop === 'number' ? props.scrollTop : undefined)
  }
)

onMounted(() => {
  // #ifdef H5
  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', handleH5Scroll, { passive: true })
  }
  // #endif
  if (typeof props.scrollTop === 'number') {
    handleScroll(props.scrollTop)
  }
})

onUnmounted(() => {
  disposed = true
  recheck = false
  if (scrollRaf) {
    cancelRaf(scrollRaf)
    scrollRaf = 0
  }
  ticking = false
  // #ifdef H5
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', handleH5Scroll)
  }
  // #endif
})

defineExpose<SeeAffixExpose>({ check })
</script>

<style lang="scss" scoped>
.see-affix__placeholder {
  box-sizing: border-box;
}

.see-affix {
  box-sizing: border-box;

  &--fixed {
    background-color: var(--see-bg-color);
  }
}
</style>
