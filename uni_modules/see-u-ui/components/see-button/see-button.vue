<template>
  <!-- #ifdef H5 -->
  <view
    :id="seeButtonId"
    :style="{ ...props.customStyle, borderRadius: props.radius + 'px' }"
    class="see-button"
    :class="[props.size]"
    @click="onTouchstart($event)"
  >
    <!-- #endif -->
    <!-- #ifndef H5 -->
    <view
      :id="seeButtonId"
      :style="{ ...props.customStyle, borderRadius: props.radius + 'px' }"
      class="see-button"
      :class="[props.size]"
      @touchstart="onTouchstart($event)"
    >
      <!-- #endif -->
      <button
        :style="{
          ...props.customStyle,
          borderRadius: props.radius + 'px',
          background: props.color
        }"
        class="see-botton-class"
        :class="[
          props.size,
          props.isDisabled && `disabled-${props.type}`,
          props.isHollow ? `hollow-${props.type}` : props.type,
          `border-${props.type}-${props.border ?? 1}`
        ]"
        :hover-class="getHoverClass"
        :disabled="props.isDisabled || props.loading"
        :aria-busy="props.loading ? 'true' : 'false'"
        :aria-disabled="props.isDisabled || props.loading ? 'true' : 'false'"
        :aria-label="displayText || undefined"
        @click="onClick($event)"
      >
        <text :style="{ color: props.textColor }" class="title">{{ displayText }}</text>
        <slot></slot>
      </button>
      <view
        v-if="props.isRipple"
        class="see-button-ripple"
        :class="{ active: active }"
        :style="{
          ...props.rippleStyle,
          top: rippleTop + 'px',
          left: rippleLeft + 'px',
          width: field.finalWidth + 'px',
          height: field.finalWidth + 'px',
          'background-color': rippleColor,
          '--ripple-time': props.rippleTime + 'ms',
          '--mask-time': props.maskTime + 'ms'
        }"
      ></view>
      <!-- #ifdef H5 -->
    </view>
    <!-- #endif -->
    <!-- #ifndef H5 -->
  </view>
  <!-- #endif -->
</template>

<script lang="ts" setup>
/**
 * Button 按钮
 * @description 此组件基于uniapp官方button，进行二次封装
 * @tutorial https://www.seeuui.cn/components/button/
 *
 * @property {String}												title			标题
 * @property {Boolean}												loading			是否加载中状态（默认false）
 * @property {String}												loadingText		加载中文案（默认跟随语言）
 * @property {"default" | "large" | "small" | "mini"}				size			大小（默认default）
 * @property {"info" | "primary" | "error" | "warning" | "success"}	type			按钮的预置样式，info，primary，error，warning，success (默认 'info' )
 * @property {Style}												color			按钮颜色(默认空，会覆盖type的颜色)
 * @property {Style}												textColor		标题颜色
 * @property {Boolean}												isRipple		是否启用水波纹（默认false）
 * @property {Number}												rippleTime		水波纹持续时间（默认500ms）
 * @property {Number}												maskTime		遮罩层持续时间（默认1000ms，建议为rippleTime的2倍）
 * @property {String}												rippleColor		水波纹颜色（默认rgba(0, 0, 0, .15)）
 * @property {Object}												rippleStyle		水波纹样式
 * @property {Object}												customStyle		按钮样式
 * @property {String | NULL}										hoverClass		点击按钮时样式
 * @property {1 | 0}												border			按钮边框（默认1，为0时无边框）
 * @property {Boolean}												isDisabled		是否禁用状态
 * @property {Number}												radius			圆角（默认4px）
 *
 * @event {Function} click 点击按钮时触发（禁用/loading 状态下不触发），回调参数为事件对象
 *
 * @example <see-button title="主要按钮" type="primary" @click="onClick" />
 */
import { ref, computed, nextTick, getCurrentInstance, onBeforeUnmount } from 'vue'
import { useI18n } from '../../locale'
import type { TouchEvent, ClientRectData, SeeButtonProps } from './type'
import { createScopedSelectorQuery } from '../../utils/shared/selectorQuery'

defineOptions({
  name: 'SeeButton'
})

let globalId = 0
const instance = getCurrentInstance()

/** ---------- props ---------- */
const props = withDefaults(defineProps<SeeButtonProps>(), {
  title: '',
  loading: false,
  loadingText: '',
  size: 'default',
  type: 'info',
  color: '',
  textColor: '',
  isRipple: false,
  rippleTime: 500,
  maskTime: 1000,
  isHollow: false,
  rippleColor: 'rgba(0, 0, 0, .15)',
  rippleStyle: null,
  customStyle: null,
  hoverClass: '',
  border: 1,
  isDisabled: false,
  radius: 4
})

/** ---------- emits ---------- */
const emit = defineEmits<{
  (e: 'click', event: unknown): void
}>()

/** ---------- state ---------- */
globalId++
const rippleTop = ref(0)
const rippleLeft = ref(0)
const active = ref(false)
const field = ref<any>({})
const seeButtonId = 'seeButton_' + globalId
let isUnmounted = false

/** i18n */
const { t } = useI18n()

/** 按钮显示文本（loading 时显示加载文案） */
const displayText = computed(() => {
  if (props.loading) {
    return props.loadingText || t('button.loading')
  }
  return props.title
})

/** ---------- methods ---------- */
/**
 * @title 生成按钮 hoverClass
 * @description 根据按钮的多种配置动态计算最终的 hover class。
 *
 * @returns {string} 最终用于组件的 hover class 名称
 */
const getHoverClass = computed(() => {
  if (props.isRipple) return 'none'
  if (props.hoverClass) return props.hoverClass

  if (props.isHollow) {
    return `button-hover-${props.type}-hollow`
  }

  return `button-hover-${props.type}`
})

/**
 * @title 触摸开始事件（H5: click / App: touchstart）
 * @description 触发水波纹动画的入口函数。
 *
 * @param {Event} e 触摸或点击事件对象
 */
const onTouchstart = (e: TouchEvent | PointerEvent | MouseEvent | Event) => {
  // 禁用/loading 时不启动水波纹，避免无意义的 selectorQuery
  if (props.isDisabled || props.loading || !props.isRipple) return
  active.value = false
  nextTick(() => activeWaves(e))
}

/**
 * @title 按钮点击
 * @description 内层 button 点击时触发 click；禁用/loading 状态下不触发。
 *
 * @param {Event} e 点击事件对象
 */
const onClick = (e: unknown) => {
  if (props.isDisabled || props.loading) return
  emit('click', e)
}

/**
 * @title 从触摸事件中安全读取触点坐标
 * @description 空 touches / changedTouches / detail 时回退为 0，避免 MP-WEIXIN 空数组解包抛错
 */
const readTouchPoint = (te: TouchEvent & { clientX?: number; clientY?: number; detail?: { clientX?: number; clientY?: number } }) => {
  // #ifdef H5
  if (typeof te.clientX === 'number') {
    return { x: te.clientX, y: (te.clientY as number) || 0 }
  }
  if (te.changedTouches && te.changedTouches[0]) {
    return { x: te.changedTouches[0].clientX, y: te.changedTouches[0].clientY }
  }
  if (te.touches && te.touches[0]) {
    return { x: te.touches[0].clientX, y: te.touches[0].clientY }
  }
  return { x: 0, y: 0 }
  // #endif

  /* eslint-disable no-unreachable */
  // #ifndef H5
  // #ifdef MP-BAIDU
  if (te.changedTouches && te.changedTouches[0]) {
    return { x: te.changedTouches[0].clientX, y: te.changedTouches[0].clientY }
  }
  // #endif

  // #ifdef MP-ALIPAY
  if (te.detail && typeof te.detail.clientX === 'number') {
    return { x: te.detail.clientX, y: te.detail.clientY || 0 }
  }
  // #endif

  // #ifndef MP-BAIDU
  // #ifndef MP-ALIPAY
  // 微信等：优先 touches，其次 changedTouches，再 detail，全部缺失则 0
  if (te.touches && te.touches[0]) {
    return { x: te.touches[0].clientX, y: te.touches[0].clientY }
  }
  if (te.changedTouches && te.changedTouches[0]) {
    return { x: te.changedTouches[0].clientX, y: te.changedTouches[0].clientY }
  }
  if (te.detail && typeof te.detail.clientX === 'number') {
    return { x: te.detail.clientX, y: te.detail.clientY || 0 }
  }
  // #endif
  // #endif
  return { x: 0, y: 0 }
  // #endif
  /* eslint-enable no-unreachable */
}

/**
 * @title 启动水波纹效果
 * @description 根据触点坐标与按钮尺寸计算水波纹的位置与直径，然后启动动画。
 *
 * 平台兼容：
 * - 百度小程序：使用 changedTouches
 * - 支付宝小程序：使用 detail
 * - 其他平台：使用 touches，并在空触点时安全回退
 *
 * @param {TouchEvent} e 触摸事件
 */
const activeWaves = (e: TouchEvent | PointerEvent | MouseEvent | Event) => {
  const te = e as TouchEvent & { clientX?: number; clientY?: number; detail?: { clientX?: number; clientY?: number } }
  getClientRect().then((data: ClientRectData) => {
    if (isUnmounted || !data?.height) return

    data.finalWidth = data.height > data.width ? data.height : data.width
    if (!data.finalWidth) return

    field.value = data

    const { x: touchesX, y: touchesY } = readTouchPoint(te)

    rippleTop.value = touchesY - data.top - data.finalWidth / 2
    rippleLeft.value = touchesX - data.left - data.finalWidth / 2

    nextTick(() => {
      if (!isUnmounted) active.value = true
    })
  })
}

/**
 * @title 获取按钮 DOM 位置与尺寸
 * @description Promise 包装的 uni.createSelectorQuery，用于获取按钮位置。
 *
 * @returns {Promise<ClientRectData>} 按钮的位置信息
 */
const getClientRect = () => {
  return new Promise((resolve) => {
    if (isUnmounted) {
      resolve(null as unknown as ClientRectData)
      return
    }
    const query = createScopedSelectorQuery(instance)
    const id = '#' + seeButtonId

    query
      .select(id)
      .boundingClientRect((data) => {
        resolve(data)
      })
      .exec()
  })
}

onBeforeUnmount(() => {
  isUnmounted = true
  active.value = false
})
</script>

<style lang="scss" scoped>
/** ---------- disabled ---------- */
.disabled-info {
  /* 适配变量 */
  background-color: var(--see-info-disabled) !important;
}

.disabled-primary {
  background-color: var(--see-primary-disabled) !important;
}

.disabled-error {
  background-color: var(--see-error-disabled) !important;
}

.disabled-warning {
  background-color: var(--see-warning-disabled) !important;
}

.disabled-success {
  background-color: var(--see-success-disabled) !important;
}

/** ---------- border ---------- */
.border-info-0,
.border-primary-0,
.border-error-0,
.border-warning-0,
.border-success-0 {
  box-shadow: none !important;
}

.border-info-1 {
  /* #ebedf0 -> var(--see-border-four-color) */
  box-shadow: inset 0 0 0 1px var(--see-info) !important;
}

.border-primary-1 {
  box-shadow: inset 0 0 0 1px var(--see-primary) !important;
}

.border-error-1 {
  box-shadow: inset 0 0 0 1px var(--see-error) !important;
}

.border-warning-1 {
  box-shadow: inset 0 0 0 1px var(--see-warning) !important;
}

.border-success-1 {
  box-shadow: inset 0 0 0 1px var(--see-success) !important;
}

/** ---------- size ---------- */
.default {
  min-width: 180rpx;
  min-height: 41px;
}

.small {
  min-width: 60px;
  min-height: 40px;
  font-size: 14px;
}

.mini {
  min-width: 30px;
  min-height: 20px;
  font-size: 10px;
}

.large {
  min-width: 100%;
  min-height: 41px;
}

/** ---------- type ---------- */
.info {
  background-color: var(--see-info);

  text {
    color: var(--see-info-text);
    /* 保持文字清晰白色 */
  }
}

.primary {
  background-color: var(--see-primary);

  text {
    color: var(--see-text);
    /* 保持文字清晰白色 */
  }
}

.error {
  background-color: var(--see-error);

  text {
    color: var(--see-text);
  }
}

.warning {
  background-color: var(--see-warning);

  text {
    color: var(--see-text);
  }
}

.success {
  background-color: var(--see-success);

  text {
    color: var(--see-text);
  }
}

/** ---------- button-hover ---------- */
.button-hover-info {
  background-color: var(--see-info-light) !important;
}

.button-hover-primary {
  background-color: var(--see-primary-dark) !important;
}

.button-hover-error {
  background-color: var(--see-error-dark) !important;
}

.button-hover-warning {
  background-color: var(--see-warning-dark) !important;
}

.button-hover-success {
  background-color: var(--see-success-dark) !important;
}

/** ---------- hollow base ---------- */
.hollow-info,
.hollow-primary,
.hollow-error,
.hollow-warning,
.hollow-success {
  background-color: transparent !important;
  border: none !important;
}

:deep(.hollow-info)::after {
  border: none !important;
}

:deep(.hollow-primary)::after {
  border: none !important;
}

:deep(.hollow-error)::after {
  border: none !important;
}

:deep(.hollow-warning)::after {
  border: none !important;
}

:deep(.hollow-success)::after {
  border: none !important;
}

/* 镂空按钮样式适配 */
.hollow-info {
  border-color: var(--see-info-border);
  color: var(--see-info);
}

.hollow-info text {
  color: var(--see-info-text);
}

.hollow-primary {
  border-color: var(--see-primary);
  color: var(--see-primary);
}

.hollow-primary text {
  color: var(--see-primary);
}

.hollow-error {
  border-color: var(--see-error);
  color: var(--see-error);
}

.hollow-error text {
  color: var(--see-error);
}

.hollow-warning {
  border-color: var(--see-warning);
  color: var(--see-warning);
}

.hollow-warning text {
  color: var(--see-warning);
}

.hollow-success {
  border-color: var(--see-success);
  color: var(--see-success);
}

.hollow-success text {
  color: var(--see-success);
}

/** ---------- hollow hover ---------- */
.button-hover-info-hollow {
  background-color: var(--see-info-light) !important;
  /* 浅灰/透明背景 */
}

.button-hover-primary-hollow {
  background-color: var(--see-primary-light) !important;
  /* 使用系统定义的浅色/透明变量 */
}

.button-hover-error-hollow {
  background-color: var(--see-error-light) !important;
}

.button-hover-warning-hollow {
  background-color: var(--see-warning-light) !important;
}

.button-hover-success-hollow {
  background-color: var(--see-success-light) !important;
}

/** ---------- components ---------- */
.title {
}

.see-button {
  position: relative;
  overflow: hidden;

  display: inline-flex;
  width: auto;

  .see-button-ripple {
    position: absolute;
    border-radius: 100%;
    background-clip: padding-box;
    pointer-events: none;
    user-select: none;
    transform: scale(0);
    opacity: 1;
  }

  .active {
    opacity: 0;
    // transform: scale(2);
    // transition: opacity 1s ease-out, transform 0.5s ease-out;
    transform: scale(0);
    opacity: 1;
    /* 两个动画同时进行：扩散(ripple-grow) 和 消失(ripple-fade) */
    animation:
      ripple-grow var(--ripple-time) linear forwards,
      ripple-fade var(--mask-time) ease-out forwards;
  }
}

@keyframes ripple-grow {
  to {
    transform: scale(2);
  }
}

@keyframes ripple-fade {
  to {
    opacity: 0;
  }
}

.see-botton-class {
  display: inline-flex;
  width: auto;

  align-items: center;
  justify-content: center;
}

button::after {
  border: none !important;
}
</style>
