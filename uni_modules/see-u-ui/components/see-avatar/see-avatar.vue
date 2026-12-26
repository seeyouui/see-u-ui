<template>
  <view class="see-avatar" :class="rootClass" :style="rootStyle" role="img" :aria-label="computedAriaLabel" @tap="onClick">
    <slot>
      <image v-if="showImage" class="see-avatar__image" :src="src" :mode="fit" :lazy-load="isLazyLoad" @load="onLoad" @error="onError" />
      <text v-else-if="text" class="see-avatar__text">{{ displayText }}</text>
      <see-icon v-else class="see-avatar__icon" :name="icon" :size="iconSize" :color="color" />
    </slot>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeAvatar 头像
 * @description 用户头像：图片 / 文字 / 图标占位，支持尺寸与形状
 * @tutorial https://www.seeuui.cn/components/avatar/
 * @property {String} src 图片地址
 * @property {String|Number} size 尺寸
 * @property {'circle'|'square'|'round'} shape 形状
 * @property {String} fit 图片裁剪模式
 * @property {String} text 文字占位
 * @property {String} icon 图标占位
 * @property {String} color 文字/图标颜色
 * @property {String} bgColor 背景色
 * @property {Boolean} isLazyLoad 懒加载
 * @event {Function} onClick 点击
 * @event {Function} onLoad 图片加载成功
 * @event {Function} onError 图片加载失败
 */
import { computed, ref, watch } from 'vue'
import SeeIcon from '../see-icon/see-icon.vue'
import type { AvatarSize, SeeAvatarEmits, SeeAvatarProps } from './type'

defineOptions({ name: 'SeeAvatar' })

const props = withDefaults(defineProps<SeeAvatarProps>(), {
  src: '',
  size: 'normal',
  shape: 'circle',
  fit: 'aspectFill',
  text: '',
  icon: '👤',
  color: 'var(--see-dark-text, #fff)',
  bgColor: 'var(--see-primary, #3c9cff)',
  isLazyLoad: true,
  ariaLabel: '',
  customClass: ''
})

const emit = defineEmits<SeeAvatarEmits>()

const imageFailed = ref(false)

watch(
  () => props.src,
  () => {
    imageFailed.value = false
  }
)

const SIZE_MAP: Record<string, string> = {
  large: '128rpx',
  normal: '80rpx',
  small: '64rpx',
  mini: '48rpx'
}

const resolveSize = (size: AvatarSize): string => {
  if (typeof size === 'number') return size + 'rpx'
  if (SIZE_MAP[size]) return SIZE_MAP[size]
  if (/^\d+(\.\d+)?$/.test(String(size))) return size + 'rpx'
  return String(size)
}

const sizeValue = computed(() => resolveSize(props.size))

const rootClass = computed(() => ['see-avatar--' + props.shape, props.customClass].filter(Boolean))

const rootStyle = computed(() => ({
  width: sizeValue.value,
  height: sizeValue.value,
  background: props.src && !imageFailed.value ? 'transparent' : props.bgColor,
  color: props.color,
  fontSize: 'calc(' + sizeValue.value + ' * 0.4)'
}))

const showImage = computed(() => Boolean(props.src) && !imageFailed.value)

const displayText = computed(() => {
  const t = (props.text || '').trim()
  if (!t) return ''
  if (/[\u4e00-\u9fff]/.test(t)) return t.slice(-1)
  return t.slice(0, 2).toUpperCase()
})

const iconSize = computed(() => {
  const raw = sizeValue.value
  const n = parseFloat(raw)
  if (!n) return 20
  if (raw.includes('rpx')) return Math.max(12, Math.round((n * 0.35) / 2))
  return Math.max(12, Math.round(n * 0.45))
})

const computedAriaLabel = computed(() => props.ariaLabel || props.text || (props.src ? '头像' : '默认头像'))

const onClick = () => emit('onClick')
const onLoad = () => emit('onLoad')
const onError = () => {
  imageFailed.value = true
  emit('onError')
}
</script>

<style lang="scss" scoped>
.see-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
  box-sizing: border-box;
  vertical-align: middle;
  position: relative;
}

.see-avatar--circle {
  border-radius: 50%;
}

.see-avatar--round {
  border-radius: 12rpx;
}

.see-avatar--square {
  border-radius: 0;
}

.see-avatar__image {
  width: 100%;
  height: 100%;
  display: block;
}

.see-avatar__text {
  font-weight: 600;
  line-height: 1;
  color: inherit;
}

.see-avatar__icon {
  line-height: 1;
}
</style>
