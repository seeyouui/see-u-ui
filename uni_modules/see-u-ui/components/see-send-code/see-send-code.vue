<template>
  <view
    class="see-send-code"
    :class="rootClass"
    role="button"
    :tabindex="isClickable ? 0 : -1"
    :aria-label="resolvedAria"
    :aria-disabled="!isClickable ? 'true' : 'false'"
    @tap="handleClick"
    @keydown="handleKeydown"
  >
    <slot :counting="isCounting" :remain="remain" :text="displayText">
      <text class="see-send-code__text">{{ displayText }}</text>
    </slot>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeSendCode 发送验证码
 * @description 带倒计时的发送验证码按钮，支持 beforeSend 异步校验、手动 start/reset 与文字/按钮两种外观
 * @tutorial https://www.seeuui.cn/components/send-code/
 */
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from '../../locale'
import type { SeeSendCodeEmits, SeeSendCodeExpose, SeeSendCodeProps } from './type'

defineOptions({ name: 'SeeSendCode' })

const props = withDefaults(defineProps<SeeSendCodeProps>(), {
  seconds: 60,
  text: '',
  countingText: '',
  variant: 'text',
  size: 'default',
  isDisabled: false,
  isAutoStart: true,
  beforeSend: undefined,
  ariaLabel: ''
})

const emit = defineEmits<SeeSendCodeEmits>()
const { t } = useI18n()

const remain = ref(0)
const isCounting = ref(false)
const isPending = ref(false)
let timer: ReturnType<typeof setInterval> | null = null

const resolvedText = computed(() => props.text || t('sendCode.text'))
const resolvedCountingText = computed(() => props.countingText || t('sendCode.counting'))
const resolvedAria = computed(() => props.ariaLabel || displayText.value)

const displayText = computed(() => {
  if (isCounting.value) {
    return resolvedCountingText.value.replace(/\{s\}/g, String(remain.value))
  }
  return resolvedText.value
})

const isClickable = computed(() => !props.isDisabled && !isCounting.value && !isPending.value)

const rootClass = computed(() => ({
  ['see-send-code--' + props.variant]: true,
  ['see-send-code--' + props.size]: true,
  'see-send-code--disabled': !isClickable.value,
  'see-send-code--counting': isCounting.value
}))

const clearTimer = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

const tick = () => {
  remain.value = Math.max(0, remain.value - 1)
  emit('onChange', remain.value)
  if (remain.value <= 0) {
    clearTimer()
    isCounting.value = false
    emit('onFinish')
  }
}

const start = (seconds?: number) => {
  clearTimer()
  const total = Math.max(1, Math.floor(Number(seconds ?? props.seconds) || 60))
  remain.value = total
  isCounting.value = true
  emit('onStart', total)
  emit('onChange', total)
  timer = setInterval(tick, 1000)
}

const reset = () => {
  clearTimer()
  isCounting.value = false
  isPending.value = false
  remain.value = 0
}

const handleClick = async () => {
  if (!isClickable.value) return

  if (typeof props.beforeSend === 'function') {
    isPending.value = true
    try {
      const ok = await props.beforeSend()
      if (ok === false) {
        isPending.value = false
        return
      }
    } catch {
      isPending.value = false
      return
    }
    isPending.value = false
  }

  emit('onSend')
  if (props.isAutoStart) {
    start()
  }
}

const handleKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault?.()
    void handleClick()
  }
  // #endif
}

onBeforeUnmount(() => {
  clearTimer()
})

defineExpose<SeeSendCodeExpose>({
  start,
  reset
})
</script>

<style lang="scss" scoped>
.see-send-code {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  cursor: pointer;

  &--text {
    color: var(--see-primary, #3c9cff);
  }

  &--button {
    padding: 0 24rpx;
    height: 64rpx;
    border-radius: 12rpx;
    background-color: var(--see-primary, #3c9cff);
    color: #ffffff;

    .see-send-code__text {
      color: #ffffff;
    }
  }

  &--small {
    font-size: 24rpx;

    &.see-send-code--button {
      height: 52rpx;
      padding: 0 18rpx;
    }
  }

  &--default {
    font-size: 28rpx;
  }

  &--large {
    font-size: 30rpx;

    &.see-send-code--button {
      height: 76rpx;
      padding: 0 28rpx;
    }
  }

  &--disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &--counting {
    cursor: default;
  }

  &__text {
    line-height: 1.3;
    white-space: nowrap;
  }
}
</style>
