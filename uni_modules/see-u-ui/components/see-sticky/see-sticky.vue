<template>
  <!-- 占位容器：始终留在文档流中，fixed 时用它撑起原始高度，避免布局跳动 -->
  <view class="see-sticky__placeholder" :style="placeholderStyle">
    <view :class="['see-sticky', { 'see-sticky--fixed': isFixed }]" :style="stickyStyle">
      <slot />
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeSticky 吸顶
 * @description 使元素在页面滚动时固定在指定位置；支持 container 边界与 scroll-view 联动（check / scrollTop）
 * @tutorial https://www.seeuui.cn/components/sticky/
 * @property {Number} offsetTop 吸顶时距离顶部距离(px)
 * @property {Number} zIndex z-index
 * @property {Boolean} isEnabled 是否开启
 * @property {String} container 容器选择器（限制吸顶不超出容器底部）
 * @property {Number} scrollTop 受控滚动位置（scroll-view 联动）
 * @event {Function} onScroll 滚动时触发，参数为 { isFixed, scrollTop }
 */
import { ref, computed, onMounted, onUnmounted, getCurrentInstance, watch } from 'vue'
// #ifndef H5
import { onPageScroll } from '@dcloudio/uni-app'
// #endif
import { raf, cancelRaf, type RafHandle } from '../../utils/shared/raf'
import { createScopedSelectorQuery } from '../../utils/shared/selectorQuery'
import type { SeeStickyEmits, SeeStickyExpose, SeeStickyProps } from './type'

defineOptions({ name: 'SeeSticky' })

const props = withDefaults(defineProps<SeeStickyProps>(), {
  offsetTop: 0,
  zIndex: 99,
  isEnabled: true,
  container: '',
  scrollTop: undefined
})

const emit = defineEmits<SeeStickyEmits>()

// 当前组件实例：SelectorQuery 需要 .in(proxy) 限定查询范围，
// 否则小程序端无法查到自定义组件内部节点，且同页多个吸顶组件会互相串位
const instance = getCurrentInstance()

const isFixed = ref(false)
const scrollTopState = ref(0)
// 内容高度：fixed 时占位元素用它撑起原始高度，避免布局塌陷
const contentHeight = ref(0)
const fixedLeft = ref(0)
const fixedWidth = ref(0)
const fixedTop = ref(0)
let ticking = false
/** 待执行的滚动测量帧，卸载时取消 */
let scrollRaf: RafHandle = 0
/** 卸载标记：H5 与小程序统一使用，阻止卸载后的 rAF / selector query 回调继续写状态或 emit */
let disposed = false
/** 测量进行中又收到新的滚动位置时记录下来，测量结束后补测一次，避免丢失最新位置 */
let recheck = false
let recheckPos: number | undefined

const stickyStyle = computed(() => {
  if (!isFixed.value) return {}

  return {
    position: 'fixed' as const,
    top: `${fixedTop.value}px`,
    left: fixedWidth.value > 0 ? `${fixedLeft.value}px` : 0,
    width: fixedWidth.value > 0 ? `${fixedWidth.value}px` : undefined,
    right: fixedWidth.value > 0 ? 'auto' : 0,
    zIndex: props.zIndex
  }
})

// fixed 时占位元素保留原始高度，非 fixed 时高度由内容自然撑开
const placeholderStyle = computed(() => {
  if (!isFixed.value || contentHeight.value === 0) return {}
  return { height: `${contentHeight.value}px` }
})

type Rect = { top: number; bottom: number; left: number; width: number; height: number }

function applyFixedState(nextFixed: boolean, nextTop: number, placeholder: Rect, scrollPos: number) {
  fixedTop.value = nextTop
  fixedLeft.value = placeholder.left
  fixedWidth.value = placeholder.width
  scrollTopState.value = scrollPos
  if (nextFixed !== isFixed.value) {
    isFixed.value = nextFixed
    emit('onScroll', { isFixed: isFixed.value, scrollTop: scrollTopState.value })
  }
}

function readExecRects(callback: (rects: { placeholder?: Rect; content?: Rect; container?: Rect }) => void) {
  const scoped = createScopedSelectorQuery(instance)
  scoped.select('.see-sticky__placeholder').boundingClientRect()
  scoped.select('.see-sticky').boundingClientRect()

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

// 统一的滚动处理函数（使用跨端安全的 raf 节流）
// 关键：始终以占位元素测量原始位置；container 限制不超出容器底部。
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
      const offset = props.offsetTop
      const pos = typeof scrollPos === 'number' ? scrollPos : Math.max(0, -placeholder.top + offset)

      let nextFixed = placeholder.top <= offset
      let nextTop = offset

      if (nextFixed && container && height > 0) {
        const maxTop = container.bottom - height
        if (maxTop < offset) {
          nextTop = maxTop
          nextFixed = container.bottom > 0
        }
      }

      if (!props.isEnabled) nextFixed = false

      applyFixedState(nextFixed, nextTop, placeholder, pos)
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

const check: SeeStickyExpose['check'] = (scrollTop) => {
  handleScroll(scrollTop)
}

// #ifdef H5
const handleH5Scroll = () => handleScroll()
// #endif

// #ifndef H5
// 小程序 / App 端：页面滚动用 onPageScroll；scroll-view 内请传 scrollTop 或调用 check()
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
      isFixed.value = false
    } else {
      handleScroll()
    }
  }
)

// offsetTop / container 变化后重新测量，避免 fixed 的 top 或容器边界停留在旧值
watch(
  () => [props.offsetTop, props.container] as const,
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
  // 仅在受控 scrollTop（scroll-view）时主动检测；页面滚动等 onPageScroll / window scroll，
  // 避免 mount 阶段抢先 emit 导致 MP 用例读到首帧 scrollTop=0。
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

defineExpose<SeeStickyExpose>({ check })
</script>

<style lang="scss" scoped>
.see-sticky__placeholder {
  box-sizing: border-box;
}

.see-sticky {
  box-sizing: border-box;

  &--fixed {
    background-color: var(--see-bg-color);
  }
}
</style>
