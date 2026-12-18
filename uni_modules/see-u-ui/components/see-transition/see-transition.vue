<template>
  <view v-if="shouldMount" class="see-transition" :class="[rootClass, customClass]" :style="rootStyle" @tap.stop>
    <slot />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeTransition 过渡动画
 * @description 声明式进入/离开过渡，内置 fade / slide / zoom 等动画
 * @tutorial https://www.seeuui.cn/components/transition/
 * @property {Boolean} show 是否展示
 * @property {String} name 动画类型
 * @property {Number|Object} duration 动画时长
 * @property {Boolean} isAppear 初次显示是否播放进入动画
 * @property {String} customClass 自定义 class
 * @property {Boolean} isDestroyOnHide 隐藏后是否销毁
 * @event {Function} onBeforeEnter 进入前
 * @event {Function} onAfterEnter 进入后
 * @event {Function} onBeforeLeave 离开前
 * @event {Function} onAfterLeave 离开后
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { SeeTransitionEmits, SeeTransitionExpose, SeeTransitionProps, TransitionName } from './type'

defineOptions({ name: 'SeeTransition' })

const props = withDefaults(defineProps<SeeTransitionProps>(), {
  show: false,
  name: 'fade',
  isAppear: false,
  customClass: '',
  isDestroyOnHide: true
})

const emit = defineEmits<SeeTransitionEmits>()

type Phase = 'idle' | 'enter' | 'leave'

const mounted = ref(false)
const phase = ref<Phase>('idle')
const isVisible = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null
let isUnmounted = false

const resolveDuration = (kind: 'enter' | 'leave') => {
  const d = props.duration
  if (d == null) return 300
  if (typeof d === 'number') return Math.max(0, d)
  const n = kind === 'enter' ? d.enter : d.leave
  return Math.max(0, n ?? 300)
}

const clearTimer = () => {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
}

const finishEnter = () => {
  if (isUnmounted) return
  phase.value = 'idle'
  emit('onAfterEnter')
}

const finishLeave = () => {
  if (isUnmounted) return
  phase.value = 'idle'
  isVisible.value = false
  emit('onAfterLeave')
}

const runEnter = () => {
  if (isUnmounted) return
  clearTimer()
  isVisible.value = true
  phase.value = 'enter'
  emit('onBeforeEnter')
  const ms = resolveDuration('enter')
  if (ms === 0) {
    finishEnter()
    return
  }
  timer = setTimeout(finishEnter, ms)
}

const runLeave = () => {
  if (isUnmounted) return
  clearTimer()
  if (!isVisible.value) {
    emit('onBeforeLeave')
    emit('onAfterLeave')
    return
  }
  phase.value = 'leave'
  emit('onBeforeLeave')
  const ms = resolveDuration('leave')
  if (ms === 0) {
    finishLeave()
    return
  }
  timer = setTimeout(finishLeave, ms)
}

watch(
  () => props.show,
  (val) => {
    emit('onUpdate:show', val)
    if (val) runEnter()
    else runLeave()
  }
)

onMounted(() => {
  mounted.value = true
  if (props.show) {
    if (props.isAppear) runEnter()
    else {
      isVisible.value = true
      phase.value = 'idle'
    }
  }
})

onBeforeUnmount(() => {
  isUnmounted = true
  clearTimer()
})

const animName = computed(() => (props.name || 'fade') as TransitionName)

const rootClass = computed(() => {
  const n = animName.value
  if (phase.value === 'enter') return [`see-tr-${n}`, `see-tr-${n}-enter-active`]
  if (phase.value === 'leave') return [`see-tr-${n}`, `see-tr-${n}-leave-active`]
  return [`see-tr-${n}`]
})

const rootStyle = computed(() => {
  const enter = resolveDuration('enter')
  const leave = resolveDuration('leave')
  const current = phase.value === 'leave' ? leave : enter
  return {
    '--see-tr-duration': current + 'ms',
    display: !isVisible.value && !props.isDestroyOnHide ? 'none' : undefined
  } as Record<string, string | undefined>
})

const shouldMount = computed(() => {
  if (props.isDestroyOnHide) return isVisible.value || phase.value === 'leave'
  return true
})

defineExpose<SeeTransitionExpose>({
  enter: runEnter,
  leave: runLeave
})
</script>

<style lang="scss" scoped>
.see-transition {
  --see-tr-duration: 300ms;
}

/* fade */
.see-tr-fade-enter-active {
  animation: see-tr-fade-in var(--see-tr-duration) ease both;
}
.see-tr-fade-leave-active {
  animation: see-tr-fade-out var(--see-tr-duration) ease both;
}
@keyframes see-tr-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes see-tr-fade-out {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}

/* fade-up / down / left / right */
@mixin fade-dir($name, $x, $y) {
  .see-tr-#{$name}-enter-active {
    animation: see-tr-#{$name}-in var(--see-tr-duration) ease both;
  }
  .see-tr-#{$name}-leave-active {
    animation: see-tr-#{$name}-out var(--see-tr-duration) ease both;
  }
  @keyframes see-tr-#{$name}-in {
    from {
      opacity: 0;
      transform: translate3d($x, $y, 0);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0);
    }
  }
  @keyframes see-tr-#{$name}-out {
    from {
      opacity: 1;
      transform: translate3d(0, 0, 0);
    }
    to {
      opacity: 0;
      transform: translate3d($x, $y, 0);
    }
  }
}

@include fade-dir(fade-up, 0, 24rpx);
@include fade-dir(fade-down, 0, -24rpx);
@include fade-dir(fade-left, 24rpx, 0);
@include fade-dir(fade-right, -24rpx, 0);

/* slide (no fade) */
@mixin slide-dir($name, $x, $y) {
  .see-tr-#{$name}-enter-active {
    animation: see-tr-#{$name}-in var(--see-tr-duration) ease both;
  }
  .see-tr-#{$name}-leave-active {
    animation: see-tr-#{$name}-out var(--see-tr-duration) ease both;
  }
  @keyframes see-tr-#{$name}-in {
    from {
      transform: translate3d($x, $y, 0);
    }
    to {
      transform: translate3d(0, 0, 0);
    }
  }
  @keyframes see-tr-#{$name}-out {
    from {
      transform: translate3d(0, 0, 0);
    }
    to {
      transform: translate3d($x, $y, 0);
    }
  }
}

@include slide-dir(slide-up, 0, 100%);
@include slide-dir(slide-down, 0, -100%);
@include slide-dir(slide-left, 100%, 0);
@include slide-dir(slide-right, -100%, 0);

/* zoom */
.see-tr-zoom-enter-active {
  animation: see-tr-zoom-in var(--see-tr-duration) ease both;
}
.see-tr-zoom-leave-active {
  animation: see-tr-zoom-out var(--see-tr-duration) ease both;
}
@keyframes see-tr-zoom-in {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
@keyframes see-tr-zoom-out {
  from {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(0.8);
  }
}

/* zoom-fade */
.see-tr-zoom-fade-enter-active {
  animation: see-tr-zoom-fade-in var(--see-tr-duration) ease both;
}
.see-tr-zoom-fade-leave-active {
  animation: see-tr-zoom-fade-out var(--see-tr-duration) ease both;
}
@keyframes see-tr-zoom-fade-in {
  from {
    opacity: 0;
    transform: scale(0.92);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
@keyframes see-tr-zoom-fade-out {
  from {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(0.92);
  }
}
</style>
