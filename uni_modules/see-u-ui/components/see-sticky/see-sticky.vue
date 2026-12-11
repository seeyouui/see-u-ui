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
import { raf } from '../../utils/shared/raf'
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

function measureRects(): Promise<{ placeholder?: Rect; content?: Rect; container?: Rect }> {
  return new Promise((resolve) => {
    const scoped = createScopedSelectorQuery(instance)
    scoped.select('.see-sticky__placeholder').boundingClientRect()
    scoped.select('.see-sticky').boundingClientRect()

    const finish = (placeholder?: Rect, content?: Rect, container?: Rect) => {
      resolve({ placeholder, content, container })
    }

    if (props.container) {
      // 容器在页面级节点上，不能用组件 .in(proxy) 查询
      const pageQuery = uni.createSelectorQuery()
      pageQuery.select(props.container).boundingClientRect()
      pageQuery.exec((pageRes: Array<Rect | null> | null) => {
        scoped.exec((res: Array<Rect | null> | null) => {
          finish((res && res[0]) || undefined, (res && res[1]) || undefined, (pageRes && pageRes[0]) || undefined)
        })
      })
      return
    }

    scoped.exec((res: Array<Rect | null> | null) => {
      finish((res && res[0]) || undefined, (res && res[1]) || undefined)
    })
  })
}

function applyFixedState(nextFixed: boolean, nextTop: number, placeholder: Rect, scrollPos: number) {
  fixedTop.value = nextTop
  fixedLeft.value = placeholder.left
  fixedWidth.value = placeholder.width
  scrollTopState.value = scrollPos
  if (nextFixed !== isFixed.value || (nextFixed && fixedTop.value !== nextTop)) {
    isFixed.value = nextFixed
    emit('onScroll', { isFixed: isFixed.value, scrollTop: scrollTopState.value })
  } else if (nextFixed) {
    // keep geometry updated while fixed
    fixedTop.value = nextTop
  }
}

// 统一的滚动处理函数（使用跨端安全的 raf 节流，小程序 / App 自动回退到 setTimeout）
// 关键：始终以占位元素(.see-sticky__placeholder)测量原始位置。
// 内容切 fixed 后其自身 top 恒等于 offsetTop，无法用于判断退出吸顶；
// 占位元素留在文档流中，其 top 能真实反映滚动位置，据此判断进入/退出。
// 若指定 container：吸顶不得越过容器底部（内容贴着容器底一起滚走）。
const handleScroll = (scrollPos?: number) => {
  if (!props.isEnabled || ticking) return
  ticking = true
  raf(() => {
    measureRects()
      .then(({ placeholder, content, container }) => {
        if (!placeholder) {
          ticking = false
          return
        }
        // 记录内容原始高度（未 fixed 时占位=内容高度）
        if (!isFixed.value && content && content.height) {
          contentHeight.value = content.height
        }
        const height = contentHeight.value || content?.height || placeholder.height || 0
        const offset = props.offsetTop
        const pos = scrollPos ?? Math.max(0, -placeholder.top + offset)

        let nextFixed = placeholder.top <= offset
        let nextTop = offset

        if (nextFixed && container && height > 0) {
          const maxTop = container.bottom - height
          if (maxTop < offset) {
            // 容器即将滚出：贴着容器底（仍用 fixed，top 随容器底变化）
            nextTop = maxTop
            nextFixed = container.bottom > 0
          }
        }

        if (!props.isEnabled) {
          nextFixed = false
        }

        applyFixedState(nextFixed, nextTop, placeholder, pos)
        ticking = false
      })
      .catch(() => {
        ticking = false
      })
  })
}

const check: SeeStickyExpose['check'] = (scrollTop) => {
  handleScroll(scrollTop)
}

// #ifdef H5
const handleH5Scroll = () => handleScroll()
// #endif

// #ifndef H5
// 小程序 / App 端：页面滚动用 onPageScroll；scroll-view 内请传 scrollTop 或调用 check()
let disposed = false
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

onMounted(() => {
  // #ifdef H5
  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', handleH5Scroll, { passive: true })
  }
  // #endif
  handleScroll(typeof props.scrollTop === 'number' ? props.scrollTop : undefined)
})

onUnmounted(() => {
  // #ifdef H5
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', handleH5Scroll)
  }
  // #endif

  // #ifndef H5
  disposed = true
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
