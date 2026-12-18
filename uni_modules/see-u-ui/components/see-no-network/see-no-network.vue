<template>
  <view
    v-if="showState"
    :class="[
      'see-no-network',
      {
        'see-no-network--fullscreen': props.isFullscreen
      }
    ]"
    role="alert"
    :aria-label="displayText"
  >
    <view class="see-no-network__content">
      <view class="see-no-network__icon">
        <text class="see-no-network__icon-text">{{ props.icon || '📡' }}</text>
      </view>
      <text class="see-no-network__text">{{ displayText }}</text>
      <view class="see-no-network__retry" role="button" :aria-label="displayRetryText" @tap="handleRetry" @click="handleRetry">
        <text class="see-no-network__retry-text">{{ displayRetryText }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeNoNetwork 无网络提示
 * @description 监听设备网络状态，在断网时显示提示信息，支持手动重试。
 * @tutorial https://www.seeuui.cn/components/no-network/
 * @property {Boolean} show 是否显示（v-model）
 * @property {String} text 提示文案
 * @property {String} retryText 重试按钮文案
 * @property {Boolean} isFullscreen 是否全屏
 * @property {String} icon 图标名称
 * @property {Boolean} autoCheck 是否自动监听
 * @property {Number} retryInterval 自动重试间隔(ms)
 * @event {Function} onRetry 点击/轻触重试时触发（模板同时绑定 @tap 与 @click，跨端一致）
 * @event {Function} onNetworkChange 网络状态变化时触发
 */
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import type { SeeNoNetworkProps, SeeNoNetworkEmits } from './type'
import { useI18n } from '../../locale'

defineOptions({ name: 'SeeNoNetwork' })

const { t } = useI18n()

const props = withDefaults(defineProps<SeeNoNetworkProps>(), {
  show: false,
  text: '',
  retryText: '',
  isFullscreen: false,
  autoCheck: true,
  retryInterval: 0
})

const displayText = computed(() => props.text || t('noNetwork.title'))
const displayRetryText = computed(() => props.retryText || t('noNetwork.retry'))

const emit = defineEmits<SeeNoNetworkEmits>()

const showState = ref(props.show)
const isOnline = ref(true)
/** 卸载标记：忽略卸载后异步返回的网络检测结果与状态回调 */
let isUnmounted = false
let retryTimer: ReturnType<typeof setInterval> | null = null

// 保存 onNetworkStatusChange 回调引用，用于在 onBeforeUnmount 中取消监听
const networkStatusChangeCallback = (res: { isConnected: boolean }) => {
  updateNetworkState(res.isConnected)
}

// 手动控制模式（show prop）
watch(
  () => props.show,
  (val) => {
    showState.value = val
  }
)

// 统一的网络状态更新函数
const updateNetworkState = (connected: boolean) => {
  // 卸载后不再改状态、不 emit、不再启动重试定时器
  if (isUnmounted) return
  isOnline.value = connected
  showState.value = !connected
  emit('update:show', !connected)
  emit('onNetworkChange', connected)

  if (connected) {
    // 网络恢复后清除自动重试定时器
    if (retryTimer) {
      clearInterval(retryTimer)
      retryTimer = null
    }
  } else {
    // 网络断开时启动自动重试定时器（如果配置了且尚未启动）
    if (props.retryInterval > 0 && !retryTimer) {
      retryTimer = setInterval(checkNetwork, props.retryInterval)
    }
  }
}

// 检测网络状态
const checkNetwork = () => {
  // #ifdef H5
  if (typeof navigator !== 'undefined') {
    updateNetworkState(navigator.onLine)
  }
  // #endif
  // #ifndef H5
  uni.getNetworkType({
    success: (res) => {
      // 异步回调可能在组件卸载后才返回
      if (isUnmounted) return
      updateNetworkState(res.networkType !== 'none')
    }
  })
  // #endif
}

// 部分端同一手势会同时触发 tap 与 click；同步锁 + 微任务释放，避免连发又不挡住有意的多次重试
let retryLock = false
const handleRetry = () => {
  if (retryLock || isUnmounted) return
  retryLock = true
  emit('onRetry')
  checkNetwork()
  Promise.resolve().then(() => {
    if (isUnmounted) return
    retryLock = false
  })
}

onMounted(() => {
  if (props.autoCheck) {
    checkNetwork()
    // #ifdef H5
    if (typeof window !== 'undefined') {
      window.addEventListener('online', checkNetwork)
      window.addEventListener('offline', checkNetwork)
    }
    // #endif
    // #ifndef H5
    uni.onNetworkStatusChange(networkStatusChangeCallback)
    // #endif

    // 自动重试（仅在网络断开时启动）
    if (props.retryInterval > 0 && !isOnline.value) {
      retryTimer = setInterval(checkNetwork, props.retryInterval)
    }
  }
})

onBeforeUnmount(() => {
  isUnmounted = true
  // #ifdef H5
  if (typeof window !== 'undefined') {
    window.removeEventListener('online', checkNetwork)
    window.removeEventListener('offline', checkNetwork)
  }
  // #endif
  // #ifndef H5
  uni.offNetworkStatusChange(networkStatusChangeCallback)
  // #endif
  if (retryTimer) {
    clearInterval(retryTimer)
    retryTimer = null
  }
})
</script>

<style lang="scss" scoped>
.see-no-network {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
  &--fullscreen {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 999;
    background-color: var(--see-bg-color);
  }
  &__content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20rpx;
  }
  &__icon-text {
    font-size: 80rpx;
  }
  &__text {
    font-size: 28rpx;
    color: var(--see-tips-color);
    text-align: center;
  }
  &__retry {
    padding: 16rpx 48rpx;
    border-radius: 40rpx;
    background-color: var(--see-primary);
  }
  &__retry-text {
    font-size: 26rpx;
    color: var(--see-text);
  }
}
</style>
