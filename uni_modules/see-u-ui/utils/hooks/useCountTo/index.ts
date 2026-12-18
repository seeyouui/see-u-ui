import { ref, computed, onBeforeUnmount, getCurrentInstance } from 'vue'

export interface CountToFormatOptions {
  decimals?: number
  decimal?: string
  separator?: string
  prefix?: string
  suffix?: string
}

export interface UseCountToOptions extends CountToFormatOptions {
  startVal?: number
  endVal?: number
  duration?: number
  useEasing?: boolean
  easingFn?: (t: number, b: number, c: number, d: number) => number
  onStart?: () => void
  onChange?: (value: number) => void
  onFinish?: () => void
  onReset?: () => void
}

export const easeOutExpo = (t: number, b: number, c: number, d: number): number => {
  return t === d ? b + c : c * (-Math.pow(2, (-10 * t) / d) + 1) + b
}

export const formatCountToValue = (value: number, options: CountToFormatOptions = {}): string => {
  const { decimals = 0, decimal = '.', separator = ',', prefix = '', suffix = '' } = options
  const parts = value.toFixed(decimals).split('.')
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator)
  const decPart = parts[1] ? `${decimal}${parts[1]}` : ''
  return `${prefix}${intPart}${decPart}${suffix}`
}

const getRaf = () => {
  if (typeof requestAnimationFrame !== 'undefined') return requestAnimationFrame
  return (cb: (time: number) => void) => +setTimeout(cb, 16)
}

const getCaf = () => {
  if (typeof cancelAnimationFrame !== 'undefined') return cancelAnimationFrame
  return (id: number) => clearTimeout(id)
}

export function useCountTo(options: UseCountToOptions = {}) {
  const { startVal = 0, endVal = 100, duration = 2000, useEasing = true, easingFn = easeOutExpo } = options

  const currentValue = ref(startVal)
  const isRunning = ref(false)
  const rafId = ref<number | null>(null)
  const startTime = ref(0)
  const animationStartValue = ref(startVal)
  const animationEndValue = ref(endVal)
  /** Live duration so prop updates (via syncOptions) take effect on next start/update. */
  const durationMs = ref(Math.max(0, duration))
  let isUnmounted = false

  const formatOptions = computed<CountToFormatOptions>(() => ({
    decimals: options.decimals ?? 0,
    decimal: options.decimal ?? '.',
    separator: options.separator ?? ',',
    prefix: options.prefix ?? '',
    suffix: options.suffix ?? ''
  }))

  const displayValue = computed(() => formatCountToValue(currentValue.value, formatOptions.value))

  const raf = getRaf()
  const caf = getCaf()

  const cleanup = () => {
    if (rafId.value != null) {
      caf(rafId.value)
      rafId.value = null
    }
    isRunning.value = false
  }

  const tick = () => {
    if (isUnmounted) return
    const d = Math.max(1, durationMs.value || 1)
    const elapsed = Date.now() - startTime.value
    const progress = Math.min(elapsed / d, 1)
    const range = animationEndValue.value - animationStartValue.value

    if (useEasing) {
      currentValue.value = easingFn(elapsed, animationStartValue.value, range, d)
    } else {
      currentValue.value = animationStartValue.value + range * progress
    }

    options.onChange?.(currentValue.value)

    if (progress >= 1) {
      currentValue.value = animationEndValue.value
      cleanup()
      if (!isUnmounted) options.onFinish?.()
      return
    }

    rafId.value = raf(tick)
  }

  const start = () => {
    if (isUnmounted || isRunning.value) return
    cleanup()
    durationMs.value = Math.max(0, options.duration ?? durationMs.value)
    animationStartValue.value = currentValue.value
    animationEndValue.value = options.endVal ?? endVal
    startTime.value = Date.now()
    isRunning.value = true
    options.onStart?.()
    rafId.value = raf(tick)
  }

  const pause = () => {
    if (!isRunning.value) return
    cleanup()
  }

  const resume = () => {
    if (isUnmounted || isRunning.value) return
    const range = animationEndValue.value - animationStartValue.value
    const done = currentValue.value - animationStartValue.value
    // 如果已完成比例 >= 1，说明动画已结束（支持递增和递减）
    if (range !== 0 && Math.abs(done / range) >= 1) return
    animationStartValue.value = currentValue.value
    startTime.value = Date.now()
    isRunning.value = true
    rafId.value = raf(tick)
  }

  const reset = () => {
    cleanup()
    currentValue.value = options.startVal ?? startVal
    animationStartValue.value = currentValue.value
    animationEndValue.value = options.endVal ?? endVal
    options.onReset?.()
  }

  const update = (value: number) => {
    if (isUnmounted) return
    cleanup()
    durationMs.value = Math.max(0, options.duration ?? durationMs.value)
    animationStartValue.value = currentValue.value
    animationEndValue.value = value
    startTime.value = Date.now()
    isRunning.value = true
    rafId.value = raf(tick)
  }

  /** Keep live options in sync when the host component's props change. */
  const syncOptions = (partial: Partial<Pick<UseCountToOptions, 'duration' | 'endVal' | 'startVal'>>) => {
    if (partial.duration != null) {
      durationMs.value = Math.max(0, partial.duration)
      options.duration = partial.duration
    }
    if (partial.endVal != null) options.endVal = partial.endVal
    if (partial.startVal != null) options.startVal = partial.startVal
  }

  if (getCurrentInstance()) {
    onBeforeUnmount(() => {
      isUnmounted = true
      cleanup()
    })
  }

  return {
    currentValue,
    displayValue,
    isRunning,
    start,
    pause,
    resume,
    reset,
    update,
    cleanup,
    syncOptions
  }
}
