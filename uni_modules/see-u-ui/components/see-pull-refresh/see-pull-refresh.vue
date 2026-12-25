<template>
  <view
    class="see-pull-refresh"
    :class="{ 'see-pull-refresh--disabled': isDisabled }"
    role="region"
    :aria-busy="status === 'loading' ? 'true' : 'false'"
    :aria-label="ariaLabelText"
    @touchstart="onTouchStart"
    @touchmove="onTouchMove"
    @touchend="onTouchEnd"
    @touchcancel="onTouchEnd"
  >
    <view class="see-pull-refresh__track" :style="trackStyle">
      <view class="see-pull-refresh__head" :style="headStyle">
        <slot v-if="status === 'pulling'" name="pulling" :distance="distance">
          <text class="see-pull-refresh__text">{{ resolvedPullingText }}</text>
        </slot>
        <slot v-else-if="status === 'loosing'" name="loosing" :distance="distance">
          <text class="see-pull-refresh__text">{{ resolvedLoosingText }}</text>
        </slot>
        <slot v-else-if="status === 'loading'" name="loading">
          <view class="see-pull-refresh__loading">
            <see-loading-icon type="spinner" size="36rpx" color="var(--see-primary, #3c9cff)" />
            <text class="see-pull-refresh__text">{{ resolvedLoadingText }}</text>
          </view>
        </slot>
        <slot v-else-if="status === 'success'" name="success">
          <text class="see-pull-refresh__text see-pull-refresh__text--success">{{ successText }}</text>
        </slot>
        <text v-else class="see-pull-refresh__text see-pull-refresh__text--placeholder">{{ resolvedPullingText }}</text>
      </view>
      <view class="see-pull-refresh__content">
        <slot />
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeePullRefresh 下拉刷新
 * @description 下拉刷新容器。支持自定义文案/插槽、阻尼与触发距离、成功态提示，以及 v-model:refreshing / finish() 控制刷新结束。
 * @tutorial https://www.seeuui.cn/components/pull-refresh/
 * @property {Boolean} refreshing 是否刷新中（v-model:refreshing）
 * @property {Boolean} isDisabled 是否禁用
 * @property {String} pullingText 下拉提示
 * @property {String} loosingText 释放提示
 * @property {String} loadingText 加载提示
 * @property {String} successText 成功提示
 * @property {Number} successDuration 成功展示时长
 * @property {Number} pullDistance 触发距离
 * @property {Number} headHeight 头部高度
 * @property {Number} damping 阻尼
 * @property {Number} scrollTop 外部滚动位置
 * @event {Function} onRefresh 触发刷新
 * @event {Function} onChange 状态变化
 * @event {Function} onUpdate:refreshing 刷新状态同步
 */
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import { raf, cancelRaf, type RafHandle } from '../../utils/shared/raf'
import SeeLoadingIcon from '../see-loading-icon/see-loading-icon.vue'
import type { SeePullRefreshProps, SeePullRefreshEmits, SeePullRefreshExpose, PullRefreshStatus } from './type'

defineOptions({ name: 'SeePullRefresh' })

const props = withDefaults(defineProps<SeePullRefreshProps>(), {
  refreshing: false,
  isDisabled: false,
  pullingText: '',
  loosingText: '',
  loadingText: '',
  successText: '',
  successDuration: 500,
  pullDistance: 50,
  headHeight: 50,
  damping: 0.5
})

const emit = defineEmits<SeePullRefreshEmits>()

const status = ref<PullRefreshStatus>('normal')
const distance = ref(0)
const ceiling = ref(true)

let startY = 0
const touching = ref(false)
/** 卸载标记：防止卸载后延迟调用 finish() 或 rAF 回调再次写入状态/创建定时器 */
let isUnmounted = false
let successTimer: ReturnType<typeof setTimeout> | null = null
/** Coalesce touchmove distance/status writes to one frame (fewer setData / re-renders). */
let moveRaf: RafHandle = 0
let pendingDistance: number | null = null
let pendingStatus: PullRefreshStatus | null = null

const resolvedPullingText = computed(() => props.pullingText || '下拉即可刷新')
const resolvedLoosingText = computed(() => props.loosingText || '释放即可刷新')
const resolvedLoadingText = computed(() => props.loadingText || '加载中...')

const ariaLabelText = computed(() => {
  if (status.value === 'loading') return resolvedLoadingText.value
  if (status.value === 'success') return props.successText || '刷新成功'
  if (status.value === 'loosing') return resolvedLoosingText.value
  if (status.value === 'pulling') return resolvedPullingText.value
  return '下拉刷新'
})

const trackStyle = computed(() => ({
  transform: distance.value > 0 ? `translate3d(0, ${distance.value}px, 0)` : 'none',
  transition: touching.value ? 'none' : 'transform 0.3s ease'
}))

const headStyle = computed(() => ({
  height: props.headHeight + 'px',
  marginTop: -props.headHeight + 'px'
}))

const clearSuccessTimer = () => {
  if (successTimer) {
    clearTimeout(successTimer)
    successTimer = null
  }
}

const emitChange = () => {
  emit('onChange', { status: status.value, distance: distance.value })
}

const setStatus = (next: PullRefreshStatus) => {
  if (status.value === next) return
  status.value = next
  emitChange()
}

const getPageScrollTop = (): number => {
  if (props.scrollTop !== undefined && props.scrollTop !== null) {
    return Number(props.scrollTop) || 0
  }
  // #ifdef H5
  if (typeof document !== 'undefined') {
    return window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0
  }
  // #endif
  return 0
}

const updateCeiling = () => {
  ceiling.value = getPageScrollTop() <= 1
}

const easeDistance = (raw: number) => {
  const damp = Math.min(1, Math.max(0.05, props.damping))
  const max = props.pullDistance * 2.5
  const eased = raw * damp
  return Math.min(max, Math.max(0, eased))
}

const cancelMoveRaf = () => {
  if (moveRaf) {
    cancelRaf(moveRaf)
    moveRaf = 0
  }
}

const clearPendingDrag = () => {
  touching.value = false
  cancelMoveRaf()
  pendingDistance = null
  pendingStatus = null
}

const startRefresh = () => {
  if (isUnmounted) return
  clearPendingDrag()
  distance.value = props.headHeight
  setStatus('loading')
  emit('onUpdate:refreshing', true)
  emit('onRefresh')
}

const reset = () => {
  clearSuccessTimer()
  if (isUnmounted) return
  distance.value = 0
  setStatus('normal')
}

const finish = (showSuccess = true) => {
  clearSuccessTimer()
  if (isUnmounted) return
  emit('onUpdate:refreshing', false)
  if (showSuccess && props.successText) {
    distance.value = props.headHeight
    setStatus('success')
    successTimer = setTimeout(() => {
      successTimer = null
      if (isUnmounted) return
      reset()
    }, props.successDuration)
  } else {
    reset()
  }
}

watch(
  () => props.refreshing,
  (val) => {
    if (isUnmounted) return
    if (val) {
      clearPendingDrag()
      clearSuccessTimer()
      if (status.value !== 'loading') {
        distance.value = props.headHeight
        setStatus('loading')
      }
    } else if (status.value === 'loading') {
      finish(true)
    }
  },
  { immediate: true }
)

const flushPendingMove = () => {
  moveRaf = 0
  const nextDistance = pendingDistance
  const nextStatus = pendingStatus
  pendingDistance = null
  pendingStatus = null
  if (isUnmounted || status.value === 'loading' || status.value === 'success') return
  if (nextDistance !== null && distance.value !== nextDistance) {
    distance.value = nextDistance
  }
  if (nextStatus !== null) {
    if (status.value !== nextStatus) setStatus(nextStatus)
    else emitChange()
  } else if (nextDistance !== null) {
    emitChange()
  }
}

const scheduleMoveFlush = () => {
  if (moveRaf) return
  moveRaf = raf(() => {
    flushPendingMove()
  })
}

const onTouchStart = (e: TouchEvent) => {
  if (isUnmounted || props.isDisabled || status.value === 'loading' || status.value === 'success') return
  updateCeiling()
  const touch = e.touches?.[0]
  if (!touch) return
  startY = touch.clientY
  touching.value = true
}

const onTouchMove = (e: TouchEvent) => {
  if (isUnmounted || !touching.value || props.isDisabled || status.value === 'loading' || status.value === 'success') return
  const touch = e.touches?.[0]
  if (!touch) return

  const delta = touch.clientY - startY
  if (delta <= 0 || !ceiling.value) {
    if ((distance.value !== 0 || pendingDistance !== null) && delta <= 0) {
      cancelMoveRaf()
      pendingDistance = null
      pendingStatus = null
      distance.value = 0
      setStatus('normal')
    }
    return
  }

  // #ifdef H5
  // H5: 阻止页面跟手滚动，避免与下拉冲突
  if (typeof document !== 'undefined' && e.cancelable && typeof e.preventDefault === 'function') {
    try {
      e.preventDefault()
    } catch {
      /* jsdom may throw */
    }
  }
  // #endif

  const next = easeDistance(delta)
  const nextStatus: PullRefreshStatus = next >= props.pullDistance ? 'loosing' : 'pulling'
  pendingDistance = next
  pendingStatus = nextStatus
  scheduleMoveFlush()
}

const onTouchEnd = () => {
  if (isUnmounted || !touching.value) return
  touching.value = false
  cancelMoveRaf()
  flushPendingMove()
  if (props.isDisabled) {
    reset()
    return
  }
  if (status.value === 'loosing') {
    startRefresh()
  } else if (status.value !== 'loading' && status.value !== 'success') {
    reset()
  }
}

onBeforeUnmount(() => {
  isUnmounted = true
  clearSuccessTimer()
  clearPendingDrag()
})

defineExpose<SeePullRefreshExpose>({ finish })
</script>

<style lang="scss" scoped>
.see-pull-refresh {
  overflow: hidden;
  min-height: 100%;
}

.see-pull-refresh--disabled {
  pointer-events: auto;
}

.see-pull-refresh__track {
  position: relative;
  will-change: transform;
}

.see-pull-refresh__head {
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  color: var(--see-tips-color, #969799);
  font-size: 28rpx;
}

.see-pull-refresh__loading {
  display: inline-flex;
  align-items: center;
  gap: 12rpx;
}

.see-pull-refresh__text {
  line-height: 1.4;
  color: var(--see-tips-color, #969799);
}

.see-pull-refresh__text--success {
  color: var(--see-success, #5ac725);
}

.see-pull-refresh__text--placeholder {
  opacity: 0;
}

.see-pull-refresh__content {
  min-height: 100%;
}
</style>
