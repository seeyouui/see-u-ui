<template>
  <view class="see-agreement" :class="{ 'see-agreement--shake': shaking }">
    <view
      class="see-agreement__box"
      :class="{ 'see-agreement__box--checked': modelValue, 'see-agreement__box--disabled': isDisabled }"
      :style="modelValue && checkedColor ? { background: checkedColor, borderColor: checkedColor } : undefined"
      role="checkbox"
      :aria-checked="modelValue ? 'true' : 'false'"
      :aria-disabled="isDisabled ? 'true' : undefined"
      :aria-label="resolvedAria"
      :tabindex="isDisabled ? -1 : 0"
      @tap="toggle"
      @keydown="handleKeydown"
    >
      <text v-if="modelValue" class="see-agreement__check">&#10003;</text>
    </view>
    <view class="see-agreement__text">
      <text class="see-agreement__prefix" @tap="toggle">{{ resolvedPrefix }}</text>
      <text v-for="(link, i) in links" :key="i" class="see-agreement__link-wrap">
        <text v-if="i > 0" class="see-agreement__sep">{{ resolvedSeparator }}</text>
        <text class="see-agreement__link" role="link" @tap.stop="handleLink(link, i)">{{ link.text }}</text>
      </text>
      <text v-if="suffix" class="see-agreement__suffix" @tap="toggle">{{ suffix }}</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeAgreement 协议勾选
 * @description 协议勾选行：复选框 + 前缀文案 + 可点击的协议链接，支持 shake 提示未勾选，常用于登录、注册与下单确认。
 * @tutorial https://www.seeuui.cn/components/agreement/
 */
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from '../../locale'
import type { AgreementLink, SeeAgreementEmits, SeeAgreementExpose, SeeAgreementProps } from './type'

defineOptions({ name: 'SeeAgreement' })

const props = withDefaults(defineProps<SeeAgreementProps>(), {
  modelValue: false,
  prefix: '',
  links: () => [],
  separator: '',
  suffix: '',
  checkedColor: '',
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeAgreementEmits>()
const { t } = useI18n()

const shaking = ref(false)
let shakeTimer: ReturnType<typeof setTimeout> | null = null
/** 卸载标记：卸载后调用 shake 不再创建定时器 */
let isUnmounted = false

const clearShakeTimer = () => {
  if (shakeTimer) {
    clearTimeout(shakeTimer)
    shakeTimer = null
  }
}

const resolvedPrefix = computed(() => props.prefix || t('agreement.prefix'))
const resolvedSeparator = computed(() => props.separator || t('agreement.separator'))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [resolvedPrefix.value, ...props.links.map((l) => l.text), props.suffix].filter(Boolean).join(' ')
})

const toggle = () => {
  if (props.isDisabled) return
  const next = !props.modelValue
  emit('update:modelValue', next)
  emit('onChange', next)
}

const handleKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (e.key === ' ' || e.key === 'Enter' || e.key === 'Spacebar') {
    // 阻止空格滚动页面，并避免与后续合成点击重复切换
    e.preventDefault?.()
    toggle()
  }
  // #endif
}

const handleLink = (link: AgreementLink, index: number) => {
  emit('onLinkClick', link, index)
}

const shake = () => {
  if (isUnmounted) return
  clearShakeTimer()
  shaking.value = false
  shakeTimer = setTimeout(() => {
    if (isUnmounted) return
    shaking.value = true
    shakeTimer = setTimeout(() => {
      shakeTimer = null
      if (isUnmounted) return
      shaking.value = false
    }, 500)
  }, 20)
}

onBeforeUnmount(() => {
  isUnmounted = true
  clearShakeTimer()
})

defineExpose<SeeAgreementExpose>({
  toggle,
  shake
})
</script>

<style lang="scss" scoped>
.see-agreement {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
  padding: 8rpx 0;
}

.see-agreement--shake {
  animation: see-agreement-shake 0.5s ease-in-out;
}

@keyframes see-agreement-shake {
  0%,
  100% {
    transform: translateX(0);
  }
  20%,
  60% {
    transform: translateX(-8rpx);
  }
  40%,
  80% {
    transform: translateX(8rpx);
  }
}

.see-agreement__box {
  flex-shrink: 0;
  width: 32rpx;
  height: 32rpx;
  margin-top: 4rpx;
  border: 1px solid var(--see-border-color, #c8c9cc);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.see-agreement__box--checked {
  background: var(--see-primary, #3c9cff);
  border-color: var(--see-primary, #3c9cff);
}

.see-agreement__box--disabled {
  opacity: 0.5;
}

.see-agreement__check {
  font-size: 22rpx;
  line-height: 1;
  color: #fff;
}

.see-agreement__text {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  font-size: 24rpx;
  line-height: 1.6;
}

.see-agreement__prefix,
.see-agreement__suffix,
.see-agreement__sep {
  color: var(--see-tips-color, #969799);
}

.see-agreement__link {
  color: var(--see-primary, #3c9cff);
}
</style>
