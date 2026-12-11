<template>
  <view
    :id="rootId"
    class="see-lazyload"
    :class="[customClass, { 'see-lazyload--loaded': visible }]"
    :style="rootStyle"
    role="presentation"
    :aria-label="ariaLabel || undefined"
    :aria-busy="visible ? undefined : 'true'"
  >
    <view v-if="visible" class="see-lazyload__content">
      <slot />
    </view>
    <view v-else class="see-lazyload__placeholder">
      <slot name="placeholder" />
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeLazyload 懒加载
 * @description 进入视口后再渲染默认插槽，支持预加载边距、占位高度与离开卸载
 * @tutorial https://www.seeuui.cn/components/lazyload/
 */
import { computed, getCurrentInstance, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import type { SeeLazyloadEmits, SeeLazyloadExpose, SeeLazyloadProps } from './type'

defineOptions({ name: 'SeeLazyload' })

const props = withDefaults(defineProps<SeeLazyloadProps>(), {
  disabled: false,
  offset: 0,
  height: '',
  unload: false,
  customClass: '',
  ariaLabel: ''
})

const emit = defineEmits<SeeLazyloadEmits>()

const instance = getCurrentInstance()
const visible = ref(false)
const rootId = `see-lazy-${Math.random().toString(36).slice(2, 10)}`
let observer: ReturnType<typeof uni.createIntersectionObserver> | null = null
let hasLoadedOnce = false

const offsetPx = computed(() => {
  const n = typeof props.offset === 'string' ? parseFloat(props.offset) : Number(props.offset)
  return Number.isFinite(n) ? n : 0
})

const rootStyle = computed(() => {
  if (visible.value || props.height === '' || props.height === undefined || props.height === null) {
    return undefined
  }
  const h = typeof props.height === 'number' ? `${props.height}px` : String(props.height)
  return { minHeight: h, height: h }
})

const setVisible = (next: boolean) => {
  if (next === visible.value) return
  visible.value = next
  if (next) {
    hasLoadedOnce = true
    emit('onLoad')
  } else if (hasLoadedOnce) {
    emit('onUnload')
  }
}

const cleanupObserver = () => {
  if (observer) {
    observer.disconnect()
    observer = null
  }
}

const setupObserver = () => {
  cleanupObserver()
  if (props.disabled) {
    setVisible(true)
    return
  }
  if (!instance?.proxy) return

  nextTick(() => {
    const margin = offsetPx.value
    observer = uni.createIntersectionObserver(instance.proxy as any, {
      thresholds: [0, 0.01, 0.1]
    })
    observer.relativeToViewport({
      top: margin,
      bottom: margin,
      left: margin,
      right: margin
    })
    observer.observe(`#${rootId}`, (res) => {
      const ratio = res?.intersectionRatio ?? 0
      if (ratio > 0) {
        setVisible(true)
        if (!props.unload) {
          cleanupObserver()
        }
      } else if (props.unload && visible.value) {
        setVisible(false)
      }
    })
  })
}

const check = () => {
  setupObserver()
}

const show = () => {
  cleanupObserver()
  setVisible(true)
}

watch(
  () => [props.disabled, props.offset, props.unload] as const,
  () => {
    if (props.disabled) {
      cleanupObserver()
      setVisible(true)
      return
    }
    if (!props.unload && visible.value) {
      cleanupObserver()
      return
    }
    setupObserver()
  }
)

onMounted(() => {
  if (props.disabled) {
    setVisible(true)
  } else {
    setupObserver()
  }
})

onUnmounted(() => {
  cleanupObserver()
})

defineExpose<SeeLazyloadExpose>({ check, show })
</script>

<style lang="scss" scoped>
.see-lazyload {
  width: 100%;
  box-sizing: border-box;
}

.see-lazyload__placeholder {
  width: 100%;
  min-height: inherit;
  height: inherit;
  box-sizing: border-box;
}
</style>
