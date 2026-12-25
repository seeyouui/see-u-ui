<template>
  <view
    v-if="modelValue"
    class="see-tour"
    :class="customClass"
    role="dialog"
    aria-modal="true"
    :aria-label="ariaLabel || '引导'"
    :style="{ zIndex: String(zIndex) }"
  >
    <!-- 全屏透明点击层：可选点击下一步 -->
    <view v-if="isMask" class="see-tour__mask-tap" :style="{ zIndex: String(zIndex) }" aria-hidden="true" @tap="onMaskTap" />
    <!-- 高亮镂空（可自定义） -->
    <slot name="highlight" :rect="targetRect" :step="activeStep" :padding="pad">
      <view v-if="targetRect" class="see-tour__highlight" :style="highlightStyle" aria-hidden="true" @tap.stop />
    </slot>
    <!-- 说明面板 -->
    <view v-if="activeStep" class="see-tour__panel" :style="panelStyle" @tap.stop>
      <slot name="content" :step="activeStep" :current="innerCurrent" :total="steps.length">
        <text class="see-tour__content" aria-live="polite">{{ activeStep.content || '' }}</text>
      </slot>
      <view v-if="isShowButtons" class="see-tour__actions" role="group" :aria-label="ariaActionsLabel || '引导操作'">
        <text class="see-tour__btn see-tour__btn--ghost" role="button" :aria-label="skipText" @tap="skip">{{ skipText }}</text>
        <view class="see-tour__actions-right">
          <text v-if="innerCurrent > 0" class="see-tour__btn see-tour__btn--ghost" role="button" :aria-label="prevText" @tap="prev">
            {{ prevText }}
          </text>
          <text v-if="innerCurrent < steps.length - 1" class="see-tour__btn see-tour__btn--primary" role="button" :aria-label="nextText" @tap="next">
            {{ nextText }}
          </text>
          <text v-else class="see-tour__btn see-tour__btn--primary" role="button" :aria-label="finishText" @tap="finish">{{ finishText }}</text>
        </view>
      </view>
      <text class="see-tour__indicator" aria-live="polite">{{ innerCurrent + 1 }} / {{ steps.length }}</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeTour 漫游式引导
 * @description 分步高亮引导，遮罩镂空 + 提示面板；支持滚动入视、缺失策略、自定义高亮插槽
 * @tutorial https://www.seeuui.cn/components/tour/
 * @property {Boolean} modelValue 是否显示
 * @property {Array} steps 步骤列表
 * @property {Number} current 当前步骤
 * @property {Boolean} isMask 是否遮罩
 * @property {String} maskColor 遮罩色
 * @property {Number} offset 面板间距
 * @property {Number} padding 高亮内边距
 * @property {Number} borderRadius 高亮圆角
 * @property {String} prevText 上一步
 * @property {String} nextText 下一步
 * @property {String} skipText 跳过
 * @property {String} finishText 完成
 * @property {Boolean} isClickMaskNext 点遮罩下一步
 * @property {Boolean} isShowButtons 显示按钮
 * @property {Number} zIndex 层级
 * @property {Boolean} isScrollIntoView 目标滚入视口
 * @property {Number} scrollDuration 滚动时长
 * @property {String} missingStrategy 缺失策略 center/skip/finish/wait
 * @event {Function} onChange 步骤变化
 * @event {Function} onFinish 完成
 * @event {Function} onSkip 跳过
 * @event {Function} onMissing 目标未找到
 * @slot content 自定义说明
 * @slot highlight 自定义高亮
 */
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { SeeTourEmits, SeeTourProps, TourMissingStrategy, TourPlacement, TourStep } from './type'

defineOptions({ name: 'SeeTour' })

const props = withDefaults(defineProps<SeeTourProps>(), {
  modelValue: false,
  steps: () => [],
  current: 0,
  isMask: true,
  maskColor: 'rgba(0, 0, 0, 0.55)',
  offset: 12,
  padding: 8,
  borderRadius: 8,
  prevText: '上一步',
  nextText: '下一步',
  skipText: '跳过',
  finishText: '完成',
  isClickMaskNext: false,
  isShowButtons: true,
  zIndex: 1100,
  customClass: '',
  isScrollIntoView: true,
  scrollDuration: 280,
  missingStrategy: 'center',
  ariaLabel: '',
  ariaActionsLabel: ''
})

const emit = defineEmits<SeeTourEmits>()
const instance = getCurrentInstance()

const innerCurrent = ref(0)
const targetRect = ref<{ left: number; top: number; width: number; height: number } | null>(null)
const winSize = ref({ width: 375, height: 667 })
/** 防止 missingStrategy=skip 时连环跳步死循环 */
const skipGuard = ref(0)
/** 卸载标记与刷新序号：防止切步、关闭或卸载后旧的异步测量/滚动回写状态 */
let isUnmounted = false
let refreshSeq = 0
let scrollTimer: ReturnType<typeof setTimeout> | null = null
let pendingScrollResolve: (() => void) | null = null

const clearScrollTimer = () => {
  if (scrollTimer) {
    clearTimeout(scrollTimer)
    scrollTimer = null
  }
  if (pendingScrollResolve) {
    const done = pendingScrollResolve
    pendingScrollResolve = null
    done()
  }
}

const steps = computed(() => props.steps || [])
const activeStep = computed<TourStep | null>(() => steps.value[innerCurrent.value] || null)

const measureWindow = () => {
  try {
    const info = uni.getSystemInfoSync()
    winSize.value = {
      width: Number(info.windowWidth) || 375,
      height: Number(info.windowHeight) || 667
    }
  } catch {
    // #ifdef H5
    if (typeof window !== 'undefined') {
      winSize.value = { width: window.innerWidth, height: window.innerHeight }
    }
    // #endif
  }
}

type Rect = { left: number; top: number; width: number; height: number }

const queryTarget = (selector: string) =>
  new Promise<Rect | null>((resolve) => {
    try {
      const q = uni.createSelectorQuery().in(instance?.proxy || instance)
      q.select(selector)
        .boundingClientRect()
        .exec((res: Array<{ left?: number; top?: number; width?: number; height?: number } | null> | null) => {
          const r = res?.[0]
          if (!r || r.width == null) {
            resolve(null)
            return
          }
          resolve({
            left: r.left || 0,
            top: r.top || 0,
            width: r.width || 0,
            height: r.height || 0
          })
        })
    } catch {
      // #ifdef H5
      try {
        if (typeof document !== 'undefined') {
          const el = document.querySelector(selector) as HTMLElement | null
          if (el) {
            const r = el.getBoundingClientRect()
            resolve({ left: r.left, top: r.top, width: r.width, height: r.height })
            return
          }
        }
      } catch {
        /* noop */
      }
      // #endif
      resolve(null)
    }
  })

const queryScrollOffset = () =>
  new Promise<number>((resolve) => {
    try {
      const q = uni.createSelectorQuery().in(instance?.proxy || instance)
      q.selectViewport()
        .scrollOffset((result: { scrollTop?: number } | Array<{ scrollTop?: number }>) => {
          const r = Array.isArray(result) ? result[0] : result
          resolve(Number(r?.scrollTop) || 0)
        })
        .exec()
    } catch {
      // #ifdef H5
      if (typeof window !== 'undefined') {
        resolve(window.pageYOffset || document.documentElement.scrollTop || 0)
        return
      }
      // #endif
      resolve(0)
    }
  })

const isRectInViewport = (rect: Rect, margin = 24) => {
  const bottom = rect.top + rect.height
  return rect.top >= margin && bottom <= winSize.value.height - margin
}

const scrollTargetIntoView = async (selector: string, rect: Rect) => {
  // #ifdef H5
  try {
    if (typeof document !== 'undefined') {
      const el = document.querySelector(selector) as HTMLElement | null
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' })
        await new Promise<void>((resolve) => {
          clearScrollTimer()
          const done = () => {
            if (scrollTimer) {
              clearTimeout(scrollTimer)
              scrollTimer = null
            }
            if (pendingScrollResolve === done) pendingScrollResolve = null
            resolve()
          }
          pendingScrollResolve = done
          scrollTimer = setTimeout(done, Math.min(props.scrollDuration, 320))
        })
        return
      }
    }
  } catch {
    /* fall through */
  }
  // #endif

  const scrollTop = await queryScrollOffset()
  // 允许负偏移以向上滚动到视口上方的目标元素
  const centerOffset = rect.top + rect.height / 2 - winSize.value.height / 2
  const targetTop = Math.max(0, scrollTop + centerOffset)
  try {
    await new Promise<void>((resolve) => {
      clearScrollTimer()
      let settled = false
      const done = () => {
        if (settled) return
        settled = true
        if (scrollTimer) {
          clearTimeout(scrollTimer)
          scrollTimer = null
        }
        if (pendingScrollResolve === done) pendingScrollResolve = null
        resolve()
      }
      pendingScrollResolve = done
      uni.pageScrollTo({
        scrollTop: targetTop,
        duration: props.scrollDuration,
        success: done,
        fail: done,
        complete: done
      })
      // 兜底：部分端无回调（若 pageScrollTo 已同步回调则不再创建定时器）
      if (!settled) {
        scrollTimer = setTimeout(done, props.scrollDuration + 40)
      }
    })
  } catch {
    /* noop */
  }
}

const resolveMissingStrategy = (): TourMissingStrategy => activeStep.value?.missingStrategy || props.missingStrategy || 'center'

const shouldScroll = () => activeStep.value?.isScrollIntoView ?? props.isScrollIntoView

const handleMissing = (element?: string) => {
  const strategy = resolveMissingStrategy()
  emit('onMissing', { current: innerCurrent.value, element, strategy })
  targetRect.value = null

  if (strategy === 'finish') {
    finish()
    return
  }
  if (strategy === 'skip') {
    skipGuard.value += 1
    if (skipGuard.value > steps.value.length + 1) {
      // 全部缺失则结束，避免死循环
      finish()
      return
    }
    if (innerCurrent.value >= steps.value.length - 1) {
      finish()
      return
    }
    const total = steps.value.length
    const nextIdx = innerCurrent.value + 1
    innerCurrent.value = nextIdx
    emit('update:current', nextIdx)
    emit('onChange', { current: nextIdx })
    emit('onNext', { current: nextIdx, total })
    nextTick(() => refreshTarget())
    return
  }
  // center / wait：无高亮，面板走居中或 wait 同样居中展示文案
}

const refreshTarget = async () => {
  const seq = ++refreshSeq
  clearScrollTimer()
  if (isUnmounted || !props.modelValue) return
  measureWindow()
  const step = activeStep.value
  if (!step?.element) {
    targetRect.value = null
    return
  }
  await nextTick()
  if (isUnmounted || seq !== refreshSeq || !props.modelValue) return
  let rect = await queryTarget(step.element)
  if (isUnmounted || seq !== refreshSeq || !props.modelValue) return
  if (!rect) {
    handleMissing(step.element)
    return
  }

  if (shouldScroll() && !isRectInViewport(rect)) {
    await scrollTargetIntoView(step.element, rect)
    if (isUnmounted || seq !== refreshSeq || !props.modelValue) return
    await nextTick()
    if (isUnmounted || seq !== refreshSeq || !props.modelValue) return
    rect = (await queryTarget(step.element)) || rect
    if (isUnmounted || seq !== refreshSeq || !props.modelValue) return
  }

  skipGuard.value = 0
  targetRect.value = rect
}

const pad = computed(() => activeStep.value?.padding ?? props.padding)
const gap = computed(() => activeStep.value?.offset ?? props.offset)

const highlightStyle = computed(() => {
  if (!targetRect.value) return {}
  const p = pad.value
  const left = Math.max(0, targetRect.value.left - p)
  const top = Math.max(0, targetRect.value.top - p)
  const width = targetRect.value.width + p * 2
  const height = targetRect.value.height + p * 2
  return {
    left: left + 'px',
    top: top + 'px',
    width: width + 'px',
    height: height + 'px',
    borderRadius: props.borderRadius + 'px',
    boxShadow: props.isMask ? '0 0 0 9999px ' + props.maskColor : 'none',
    zIndex: String(props.zIndex + 1)
  }
})

const resolvePlacement = (): Exclude<TourPlacement, 'auto'> => {
  const pref = activeStep.value?.placement || 'auto'
  if (pref !== 'auto') return pref
  if (!targetRect.value) return 'bottom'
  const spaceBelow = winSize.value.height - (targetRect.value.top + targetRect.value.height)
  return spaceBelow > 160 ? 'bottom' : 'top'
}

const panelStyle = computed(() => {
  const place = resolvePlacement()
  const style: Record<string, string> = {
    zIndex: String(props.zIndex + 2),
    maxWidth: Math.min(320, winSize.value.width - 32) + 'px'
  }
  if (!targetRect.value) {
    style.left = '50%'
    style.top = '40%'
    style.transform = 'translate(-50%, -50%)'
    return style
  }
  const p = pad.value
  const g = gap.value
  const left = targetRect.value.left - p
  const top = targetRect.value.top - p
  const width = targetRect.value.width + p * 2
  const height = targetRect.value.height + p * 2
  const centerX = left + width / 2

  if (place === 'bottom') {
    style.left = Math.min(winSize.value.width - 24, Math.max(16, centerX)) + 'px'
    style.top = top + height + g + 'px'
    style.transform = 'translateX(-50%)'
  } else if (place === 'top') {
    style.left = Math.min(winSize.value.width - 24, Math.max(16, centerX)) + 'px'
    style.top = top - g + 'px'
    style.transform = 'translate(-50%, -100%)'
  } else if (place === 'left') {
    style.left = left - g + 'px'
    style.top = top + height / 2 + 'px'
    style.transform = 'translate(-100%, -50%)'
  } else {
    style.left = left + width + g + 'px'
    style.top = top + height / 2 + 'px'
    style.transform = 'translateY(-50%)'
  }
  return style
})

const setCurrent = (idx: number, emitChange = true) => {
  const total = steps.value.length
  const next = Math.max(0, Math.min(total - 1, idx))
  innerCurrent.value = next
  emit('update:current', next)
  if (emitChange) emit('onChange', { current: next })
  refreshTarget()
}

const close = () => {
  emit('update:modelValue', false)
}

const next = () => {
  const total = steps.value.length
  if (innerCurrent.value >= total - 1) {
    finish()
    return
  }
  const prev = innerCurrent.value
  setCurrent(prev + 1)
  emit('onNext', { current: prev + 1, total })
}

const prev = () => {
  if (innerCurrent.value <= 0) return
  const cur = innerCurrent.value
  setCurrent(cur - 1)
  emit('onPrev', { current: cur - 1, total: steps.value.length })
}

const finish = () => {
  emit('onFinish', { current: innerCurrent.value, total: steps.value.length })
  close()
}

const skip = () => {
  emit('onSkip', { current: innerCurrent.value, total: steps.value.length })
  close()
}

const onMaskTap = () => {
  if (props.isClickMaskNext) next()
}

watch(
  () => props.modelValue,
  (show) => {
    if (show) {
      skipGuard.value = 0
      innerCurrent.value = props.current || 0
      emit('update:current', innerCurrent.value)
      nextTick(() => refreshTarget())
    } else {
      refreshSeq++
      clearScrollTimer()
      targetRect.value = null
      skipGuard.value = 0
    }
  },
  { immediate: true }
)

watch(
  () => props.current,
  (c) => {
    if (typeof c === 'number' && c !== innerCurrent.value) {
      setCurrent(c, false)
    }
  }
)

/** Layout-affecting step identity — skip remasure on content-only edits. */
const stepsLayoutIdentity = () =>
  (props.steps || [])
    .map((s) => [s.element || '', s.padding ?? '', s.offset ?? '', s.placement || '', s.missingStrategy || '', s.isScrollIntoView ?? ''].join('\0'))
    .join('|')

watch(stepsLayoutIdentity, () => {
  if (props.modelValue) refreshTarget()
})

onBeforeUnmount(() => {
  isUnmounted = true
  refreshSeq++
  clearScrollTimer()
})

defineExpose({ next, prev, finish, skip, refresh: refreshTarget })
</script>

<style lang="scss" scoped>
.see-tour {
  position: fixed;
  inset: 0;
  pointer-events: none;
}

.see-tour__mask-tap {
  position: fixed;
  inset: 0;
  pointer-events: auto;
  background: transparent;
}

.see-tour__highlight {
  position: fixed;
  pointer-events: none;
  background: transparent;
  box-sizing: border-box;
}

.see-tour__panel {
  position: fixed;
  pointer-events: auto;
  padding: 24rpx;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
  box-shadow: var(--see-tour-card-shadow, 0 8rpx 32rpx rgba(0, 0, 0, 0.18));
  color: var(--see-text-color, #323233);
}

.see-tour__content {
  display: block;
  font-size: 28rpx;
  line-height: 1.5;
  margin-bottom: 20rpx;
}

.see-tour__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-tour__actions-right {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.see-tour__btn {
  font-size: 26rpx;
  padding: 8rpx 20rpx;
  border-radius: 8rpx;
}

.see-tour__btn--ghost {
  color: var(--see-tips-color, #969799);
}

.see-tour__btn--primary {
  color: var(--see-dark-text, #fff);
  background: var(--see-primary, #3c9cff);
}

.see-tour__indicator {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #969799);
  text-align: right;
}
</style>
